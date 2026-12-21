/* =============================================================================
   charts.js — D3 v7 visualization library.
   Every visualization is a factory: (stage, ctx) => { play(), stop?() }.
   Colors are applied via `style("fill","var(--token)")` so runtime theme
   switching cascades automatically through CSS variables — no recompute needed.
   ========================================================================== */

const NS = "http://www.w3.org/2000/svg";

/* Honor prefers-reduced-motion: collapse every D3 transition to its final state
   instantly. This is both an accessibility feature and what makes the charts
   render deterministically (no mid-animation flashes). */
const REDUCED = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
if (REDUCED && d3.transition) {
  const _t = d3.selection.prototype.transition;
  d3.selection.prototype.transition = function (...a) { return _t.apply(this, a).duration(0).delay(0); };
  const _delay = d3.transition.prototype.delay;
  d3.transition.prototype.delay = function () { return _delay.call(this, 0); };
  const _dur = d3.transition.prototype.duration;
  d3.transition.prototype.duration = function () { return _dur.call(this, 0); };
}

/* ── Shared helpers ──────────────────────────────────────────────────────── */
let tooltip;
function tip() {
  if (!tooltip) tooltip = d3.select("body").append("div").attr("class", "d3-tooltip");
  return tooltip;
}
function showTip(html, ev) {
  tip().html(html).style("opacity", 1)
    .style("left", `${ev.clientX + 14}px`).style("top", `${ev.clientY - 10}px`);
}
function hideTip() { tip().style("opacity", 0); }

function svg(stage, w, h) {
  d3.select(stage).selectAll("svg").remove();
  return d3.select(stage).append("svg")
    .attr("viewBox", `0 0 ${w} ${h}`)
    .attr("preserveAspectRatio", "xMidYMid meet")
    .attr("width", "100%").attr("height", "100%");
}

/** Count up a number into a <text> or DOM node. */
function countUp(node, to, { dur = 1400, decimals = 0, prefix = "", suffix = "" } = {}) {
  const sel = d3.select(node);
  sel.transition().duration(dur).ease(d3.easeCubicOut)
    .tween("t", function () {
      const i = d3.interpolateNumber(0, to);
      return (t) => { this.textContent = prefix + i(t).toFixed(decimals) + suffix; };
    });
}

/* Faint dotted "world" canvas for the map visualizations + abstract city coords
   (relative 0..1 in a 620×520 frame — stylized, not geographic). */
const CITIES = {
  abancay:  { x: 0.30, y: 0.62, name: "Abancay, Perú" },
  lima:     { x: 0.40, y: 0.46, name: "Lima, Perú" },
  rio:      { x: 0.72, y: 0.66, name: "Rio de Janeiro, Brasil" },
  marbella: { x: 0.78, y: 0.20, name: "Marbella, España" },
  vancouver:{ x: 0.16, y: 0.18, name: "Vancouver, Canadá" },
};

function dottedField(g, w, h) {
  const dots = [];
  const step = 26;
  for (let x = step; x < w; x += step)
    for (let y = step; y < h; y += step)
      if (Math.random() > 0.35) dots.push([x, y]);
  g.selectAll("circle.bgdot").data(dots).join("circle")
    .attr("class", "bgdot").attr("cx", (d) => d[0]).attr("cy", (d) => d[1]).attr("r", 1.1)
    .style("fill", "var(--text)").style("opacity", 0)
    .transition().delay((_, i) => i * 2).duration(600).style("opacity", 0.10);
}

/** Draw an animated arc between two CITIES keys, with a travelling dot. */
function arc(g, w, h, fromKey, toKey, { delay = 300, color = "var(--accent)" } = {}) {
  const a = CITIES[fromKey], b = CITIES[toKey];
  const p1 = [a.x * w, a.y * h], p2 = [b.x * w, b.y * h];
  const mid = [(p1[0] + p2[0]) / 2, Math.min(p1[1], p2[1]) - Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) * 0.34];
  const path = `M${p1[0]},${p1[1]} Q${mid[0]},${mid[1]} ${p2[0]},${p2[1]}`;

  const line = g.append("path").attr("d", path).attr("fill", "none")
    .style("stroke", color).style("stroke-width", 2).attr("stroke-dasharray", function () { return this.getTotalLength(); })
    .attr("stroke-dashoffset", function () { return this.getTotalLength(); });
  const len = line.node().getTotalLength();
  line.transition().delay(delay).duration(1400).ease(d3.easeCubicInOut).attr("stroke-dashoffset", 0);

  // City markers
  [ [a, p1], [b, p2] ].forEach(([city, p], i) => {
    const node = g.append("g").attr("transform", `translate(${p[0]},${p[1]})`).style("opacity", 0);
    node.append("circle").attr("r", 16).style("fill", color).style("opacity", 0.14);
    node.append("circle").attr("r", 4.5).style("fill", color);
    node.append("text").attr("y", 32).attr("text-anchor", "middle").attr("class", "viz-strong")
      .style("font-size", "13px").text(city.name);
    node.transition().delay(delay + i * 1200).duration(500).style("opacity", 1);
    node.select("circle").append("animate").attr("attributeName", "r").attr("values", "12;20;12")
      .attr("dur", "2.4s").attr("repeatCount", "indefinite");
  });

  // Travelling pulse
  const dot = g.append("circle").attr("r", 4).style("fill", "var(--text)").style("opacity", 0);
  dot.transition().delay(delay).duration(0).style("opacity", 1)
    .transition().duration(1400).ease(d3.easeCubicInOut)
    .tween("move", () => (t) => { const p = line.node().getPointAtLength(len * t); dot.attr("cx", p.x).attr("cy", p.y); })
    .transition().duration(400).style("opacity", 0);
  return path;
}

/* ── 0 · map-origin ──────────────────────────────────────────────────────── */
function mapOrigin(stage, ctx) {
  const W = 620, H = 520, s = svg(stage, W, H);
  const g = s.append("g");
  return { play() {
    g.selectAll("*").remove();
    dottedField(g, W, H);
    arc(g, W, H, "abancay", "lima", { delay: 400 });
    g.append("text").attr("x", W / 2).attr("y", H - 18).attr("text-anchor", "middle")
      .attr("class", "viz-mono").style("opacity", 0)
      .text(ctx.i18n.lang === "es" ? "Dos ciudades, una infancia en movimiento" : "Two cities, a childhood in motion")
      .transition().delay(2200).duration(800).style("opacity", 1);
  }, retheme() {} };
}

/* ── 1 · math-medal — golden spiral + medal that draws ───────────────────── */
function mathMedal(stage, ctx) {
  const W = 560, H = 520, s = svg(stage, W, H);
  const g = s.append("g").attr("transform", `translate(${W / 2},${H / 2 - 10})`);
  return { play() {
    g.selectAll("*").remove();
    // Fibonacci-ish spiral of dots
    const N = 90, gold = Math.PI * (3 - Math.sqrt(5));
    const pts = d3.range(N).map((i) => { const r = 9 * Math.sqrt(i); const a = i * gold; return [Math.cos(a) * r, Math.sin(a) * r, i]; });
    g.selectAll("circle.sp").data(pts).join("circle").attr("class", "sp")
      .attr("cx", (d) => d[0]).attr("cy", (d) => d[1]).attr("r", 0)
      .style("fill", (d) => d[2] % 3 === 0 ? "var(--accent)" : "var(--text)")
      .style("opacity", (d) => 0.25 + (d[2] / N) * 0.6)
      .transition().delay((d) => d[2] * 18).duration(500).ease(d3.easeBackOut).attr("r", (d) => 2 + d[2] / 26);

    // Medal
    const medal = g.append("g").style("opacity", 0);
    medal.append("circle").attr("r", 52).attr("fill", "none").style("stroke", "var(--accent)").style("stroke-width", 3)
      .attr("stroke-dasharray", 327).attr("stroke-dashoffset", 327)
      .transition().delay(1700).duration(1200).attr("stroke-dashoffset", 0);
    medal.append("circle").attr("r", 52).style("fill", "var(--accent)").style("opacity", 0.10);
    medal.append("text").attr("text-anchor", "middle").attr("y", 6).style("font-size", "34px")
      .style("font-family", "var(--font-serif)").style("font-weight", 700).style("fill", "var(--accent)").text("1");
    medal.transition().delay(1700).duration(700).style("opacity", 1);

    g.append("text").attr("y", 110).attr("text-anchor", "middle").attr("class", "viz-strong")
      .style("font-size", "14px").style("opacity", 0).text(ctx.i18n.t(ctx.data.medal))
      .transition().delay(2400).duration(700).style("opacity", 1);
  }, retheme() {} };
}

/* ── 2 · hex-edit — flickering hex bytes resolving into a poké-ball ──────── */
function hexEdit(stage, ctx) {
  const W = 600, H = 520, s = svg(stage, W, H);
  const g = s.append("g");
  const cols = 16, rows = 13, cw = W / cols, ch = (H - 60) / rows;
  return { play() {
    g.selectAll("*").remove();
    const cells = d3.range(rows * cols).map((i) => ({ i, c: i % cols, r: (i / cols) | 0 }));
    const hex = () => Math.floor(Math.random() * 256).toString(16).padStart(2, "0").toUpperCase();
    const t = g.selectAll("text.hx").data(cells).join("text").attr("class", "hx")
      .attr("x", (d) => d.c * cw + cw / 2).attr("y", (d) => d.r * ch + ch / 2 + 4)
      .attr("text-anchor", "middle").style("font-family", "var(--font-mono)").style("font-size", "12px")
      .style("fill", "var(--text-mute-solid)").style("opacity", 0).text(hex);
    t.transition().delay((d) => d.i * 6).duration(300).style("opacity", 0.5);
    const flick = setInterval(() => t.filter(() => Math.random() > 0.85).text(hex), 120);

    // Highlight bytes that spell the poké-ball, then reveal it
    setTimeout(() => {
      const cx = W / 2, cy = (H - 60) / 2;
      t.filter((d) => Math.hypot(d.c * cw + cw / 2 - cx, d.r * ch + ch / 2 - cy) < 95)
        .transition().duration(600).style("fill", "var(--accent)").style("opacity", 0.9);
    }, 1600);
    setTimeout(() => {
      clearInterval(flick);
      const cx = W / 2, cy = (H - 60) / 2;
      const pk = g.append("g").attr("transform", `translate(${cx},${cy})`).style("opacity", 0);
      pk.append("circle").attr("r", 70).style("fill", "var(--bg)").style("stroke", "var(--accent)").style("stroke-width", 3);
      pk.append("path").attr("d", "M-70,0 A70,70 0 0,1 70,0 Z").style("fill", "var(--accent)").style("opacity", 0.85);
      pk.append("rect").attr("x", -70).attr("y", -3).attr("width", 140).attr("height", 6).style("fill", "var(--accent)");
      pk.append("circle").attr("r", 16).style("fill", "var(--bg)").style("stroke", "var(--accent)").style("stroke-width", 4);
      pk.transition().duration(900).ease(d3.easeBackOut).style("opacity", 1);
    }, 3000);

    g.append("text").attr("x", W / 2).attr("y", H - 16).attr("text-anchor", "middle").attr("class", "viz-mono")
      .style("opacity", 0).text(ctx.i18n.lang === "es" ? "edición hexadecimal → mi primer código" : "hex editing → my first code")
      .transition().delay(3400).duration(700).style("opacity", 1);
    this._flick = flick;
  }, stop() { clearInterval(this._flick); }, retheme() {} };
}

/* ── 3 · growth-line — non-monotonic growth curve with area ──────────────── */
function growthLine(stage, ctx) {
  const W = 620, H = 480, m = { t: 40, r: 24, b: 44, l: 40 }, s = svg(stage, W, H);
  const g = s.append("g");
  const data = [3, 5, 4, 7, 6, 4, 8, 7, 9, 7, 11, 13];
  const x = d3.scaleLinear().domain([0, data.length - 1]).range([m.l, W - m.r]);
  const y = d3.scaleLinear().domain([0, 14]).range([H - m.b, m.t]);
  return { play() {
    g.selectAll("*").remove();
    // baseline
    g.append("line").attr("x1", m.l).attr("x2", W - m.r).attr("y1", y(0)).attr("y2", y(0))
      .style("stroke", "var(--border)");
    const area = d3.area().x((_, i) => x(i)).y0(y(0)).y1((d) => y(d)).curve(d3.curveCatmullRom);
    const line = d3.line().x((_, i) => x(i)).y((d) => y(d)).curve(d3.curveCatmullRom);
    g.append("path").datum(data).attr("d", area).style("fill", "var(--accent)").style("opacity", 0)
      .transition().delay(900).duration(1200).style("opacity", 0.12);
    const p = g.append("path").datum(data).attr("d", line).attr("fill", "none")
      .style("stroke", "var(--accent)").style("stroke-width", 2.5);
    const len = p.node().getTotalLength();
    p.attr("stroke-dasharray", len).attr("stroke-dashoffset", len)
      .transition().duration(1800).ease(d3.easeCubicInOut).attr("stroke-dashoffset", 0);
    g.selectAll("circle.pt").data(data).join("circle").attr("class", "pt")
      .attr("cx", (_, i) => x(i)).attr("cy", (d) => y(d)).attr("r", 0).style("fill", "var(--bg)")
      .style("stroke", "var(--accent)").style("stroke-width", 2)
      .transition().delay((_, i) => 400 + i * 130).duration(400).attr("r", (_, i) => i === data.length - 1 ? 6 : 3.5);
    // annotation on a dip
    const dipI = 5;
    g.append("text").attr("x", x(dipI)).attr("y", y(data[dipI]) + 26).attr("text-anchor", "middle")
      .attr("class", "viz-mono").style("opacity", 0).text(ctx.i18n.lang === "es" ? "↑ la dificultad enseña" : "↑ difficulty teaches")
      .transition().delay(2000).duration(700).style("opacity", 1);
  }, retheme() {} };
}

/* ── 4 · teaching-spread — knowledge radiating from one node ─────────────── */
function teachingSpread(stage, ctx) {
  const W = 560, H = 520, s = svg(stage, W, H);
  const g = s.append("g").attr("transform", `translate(${W / 2},${H / 2})`);
  return { play() {
    g.selectAll("*").remove();
    const ring = [9, 16];
    ring.forEach((n, ri) => {
      const R = 90 + ri * 95;
      d3.range(n).forEach((i) => {
        const a = (i / n) * Math.PI * 2 + ri;
        const px = Math.cos(a) * R, py = Math.sin(a) * R;
        g.append("line").attr("x1", 0).attr("y1", 0).attr("x2", 0).attr("y2", 0)
          .style("stroke", "var(--accent)").style("opacity", 0.18)
          .transition().delay(600 + ri * 500 + i * 30).duration(700).attr("x2", px).attr("y2", py);
        g.append("circle").attr("cx", 0).attr("cy", 0).attr("r", ri === 0 ? 6 : 4.5)
          .style("fill", "var(--text)").style("opacity", 0)
          .transition().delay(700 + ri * 500 + i * 30).duration(500)
          .attr("cx", px).attr("cy", py).style("opacity", 0.7);
      });
    });
    const c = g.append("g");
    c.append("circle").attr("r", 30).style("fill", "var(--bg)");
    c.append("circle").attr("r", 30).style("fill", "var(--accent)").style("opacity", 0.16);
    c.append("circle").attr("r", 30).attr("fill", "none").style("stroke", "var(--accent)").style("stroke-width", 2);
    c.append("circle").attr("r", 30).style("fill", "none").style("stroke", "var(--accent)").style("opacity", 0.5)
      .append("animate").attr("attributeName", "r").attr("values", "30;120").attr("dur", "2.6s").attr("repeatCount", "indefinite");
    c.select(":nth-child(4)").style("opacity", 0.4);
    c.append("text").attr("text-anchor", "middle").attr("y", 5).style("font-size", "22px").text("✺")
      .style("fill", "var(--accent)");
    g.append("text").attr("y", H / 2 - 24).attr("text-anchor", "middle").attr("class", "viz-mono").style("opacity", 0)
      .text(ctx.i18n.lang === "es" ? "enseñar es aprender dos veces" : "to teach is to learn twice")
      .transition().delay(1800).duration(700).style("opacity", 1);
  }, retheme() {} };
}

/* ── 5 · waveform — animated audio bars (immersive overlay) ──────────────── */
function waveform(stage, ctx) {
  const W = 620, H = 140, s = svg(stage, W, H);
  const g = s.append("g");
  const N = 64, bw = W / N;
  let raf;
  return { play() {
    g.selectAll("*").remove();
    const bars = g.selectAll("rect").data(d3.range(N)).join("rect")
      .attr("x", (d) => d * bw + 1).attr("width", bw - 2).attr("rx", 1.5)
      .style("fill", (d) => d % 4 === 0 ? "var(--accent)" : "var(--text)").style("opacity", 0.85);
    if (REDUCED) { bars.each(function (d) { const h = 6 + (Math.sin(d * 0.5) * 0.5 + 0.5) * (H - 16); d3.select(this).attr("height", h).attr("y", H - h); }); return; }
    let t0 = performance.now();
    const tick = (now) => {
      const t = (now - t0) / 1000;
      bars.attr("height", (d) => { const v = (Math.sin(d * 0.5 + t * 4) * 0.5 + 0.5) * (Math.sin(d * 0.18 + t) * 0.5 + 0.5); return 6 + v * (H - 10); })
        .attr("y", function () { return H - +this.getAttribute("height"); });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }, stop() { cancelAnimationFrame(raf); }, retheme() {} };
}

/* ── 6 · accel-path — stepped timeline with a "skip" jump ────────────────── */
function accelPath(stage, ctx) {
  const W = 620, H = 460, s = svg(stage, W, H);
  const g = s.append("g");
  return { play() {
    g.selectAll("*").remove();
    const steps = [ "Primaria", "↑ +1", "Secundaria", "ADUNI", "UNAC · Física (14)" ];
    const baseY = H - 120, dx = (W - 150) / (steps.length - 1);
    const pts = steps.map((_, i) => [75 + i * dx, baseY - (i === 1 ? 80 : 0)]);
    const line = d3.line().curve(d3.curveMonotoneX);
    const p = g.append("path").datum(pts).attr("d", line).attr("fill", "none")
      .style("stroke", "var(--accent)").style("stroke-width", 2.5);
    const len = p.node().getTotalLength();
    p.attr("stroke-dasharray", len).attr("stroke-dashoffset", len)
      .transition().duration(1800).ease(d3.easeCubicInOut).attr("stroke-dashoffset", 0);
    pts.forEach((pt, i) => {
      const node = g.append("g").attr("transform", `translate(${pt[0]},${pt[1]})`).style("opacity", 0);
      node.append("circle").attr("r", i === 1 ? 7 : 5).style("fill", i === 1 ? "var(--accent)" : "var(--bg)")
        .style("stroke", "var(--accent)").style("stroke-width", 2);
      node.append("text").attr("y", i === 1 ? -16 : 24).attr("text-anchor", "middle").attr("class", "viz-label")
        .style("font-size", "12px").style("fill", i === 1 ? "var(--accent)" : "var(--text-soft)").text(steps[i]);
      node.transition().delay(500 + i * 320).duration(500).style("opacity", 1);
    });
    g.append("text").attr("x", W / 2).attr("y", H - 18).attr("text-anchor", "middle").attr("class", "viz-mono").style("opacity", 0)
      .text(ctx.i18n.lang === "es" ? "ingresé a la UNAC a los 14 · 2018" : "entered UNAC at 14 · 2018")
      .transition().delay(2200).duration(700).style("opacity", 1);
  }, retheme() {} };
}

/* ── 7 · decision-fork — CS vs Data Science, one chosen ──────────────────── */
function decisionFork(stage, ctx) {
  const W = 600, H = 500, s = svg(stage, W, H);
  const g = s.append("g");
  const es = ctx.i18n.lang === "es";
  return { play() {
    g.selectAll("*").remove();
    const start = [W / 2, H - 70];
    const cs = [W * 0.22, 90], ds = [W * 0.78, 90];
    const mk = (end, chosen, label) => {
      const R = chosen ? 30 : 22, foot = end[1] + R;
      const path = `M${start[0]},${start[1]} C${start[0]},${(start[1]+end[1])/2} ${end[0]},${(start[1]+foot)/2} ${end[0]},${foot}`;
      const p = g.append("path").attr("d", path).attr("fill", "none")
        .style("stroke", chosen ? "var(--accent)" : "var(--border-strong)")
        .style("stroke-width", chosen ? 3 : 1.5).style("opacity", chosen ? 1 : 0.5)
        .style("stroke-dasharray", chosen ? "none" : "5 5");
      const len = p.node().getTotalLength();
      if (chosen) p.attr("stroke-dasharray", len).attr("stroke-dashoffset", len)
        .transition().delay(700).duration(1400).attr("stroke-dashoffset", 0);
      const node = g.append("g").attr("transform", `translate(${end[0]},${end[1]})`).style("opacity", 0);
      node.append("circle").attr("r", chosen ? 30 : 22).style("fill", chosen ? "var(--accent)" : "var(--node)")
        .style("opacity", chosen ? 0.16 : 1).style("stroke", chosen ? "var(--accent)" : "var(--border-strong)").style("stroke-width", 2);
      node.append("text").attr("text-anchor", "middle").attr("y", -R - 12).style("font-size", chosen ? "14px" : "13px")
        .style("font-weight", chosen ? 600 : 400).style("fill", chosen ? "var(--accent)" : "var(--text-soft)").text(label);
      node.transition().delay(chosen ? 1900 : 400).duration(600).style("opacity", 1);
    };
    g.append("circle").attr("cx", start[0]).attr("cy", start[1]).attr("r", 7).style("fill", "var(--text)");
    g.append("text").attr("x", start[0]).attr("y", start[1] + 28).attr("text-anchor", "middle").attr("class", "viz-mono")
      .text("UTEC");
    mk(cs, false, "Computer Science");
    mk(ds, true, "Data Science");
    g.append("text").attr("x", ds[0]).attr("y", ds[1] - 64).attr("text-anchor", "middle").attr("class", "viz-mono")
      .style("fill", "var(--accent)").style("opacity", 0)
      .text(es ? "1 semana antes" : "1 week before")
      .transition().delay(2400).duration(700).style("opacity", 1);
  }, retheme() {} };
}

/* ── 8 & 12 · force-directed networks ────────────────────────────────────── */
function forceNetwork(stage, ctx, nodes, links, centerLabel) {
  const W = 620, H = 560, s = svg(stage, W, H);
  const g = s.append("g");
  let sim;
  return { play() {
    g.selectAll("*").remove();
    const ns = nodes.map((d) => ({ ...d }));
    const ls = links.map((d) => ({ ...d }));
    const link = g.append("g").selectAll("line").data(ls).join("line")
      .style("stroke", "var(--border-strong)").style("stroke-width", 1).style("opacity", 0);
    const node = g.append("g").selectAll("g").data(ns).join("g").style("cursor", "pointer").style("opacity", 0);
    node.append("circle").attr("r", (d) => d.r)
      .style("fill", (d) => d.core ? "var(--accent)" : "var(--node)")
      .style("stroke", (d) => d.core ? "var(--accent)" : "var(--border-strong)").style("stroke-width", 1.5);
    node.append("text").attr("text-anchor", "middle").attr("y", (d) => d.r + 14).attr("class", "viz-label")
      .style("font-size", "11px").style("fill", (d) => d.core ? "var(--accent)" : "var(--text-soft)").text((d) => d.label);
    node.on("mousemove", (ev, d) => d.note && showTip(`<strong>${d.label}</strong><br>${ctx.i18n.t(d.note)}`, ev)).on("mouseleave", hideTip);
    link.transition().delay(600).duration(800).style("opacity", 0.5);
    node.transition().delay((_, i) => 300 + i * 60).duration(600).style("opacity", 1);

    sim = d3.forceSimulation(ns)
      .force("link", d3.forceLink(ls).id((d) => d.id).distance((d) => d.dist || 140).strength(0.4))
      .force("charge", d3.forceManyBody().strength(-420))
      .force("center", d3.forceCenter(W / 2, H / 2))
      .force("collide", d3.forceCollide((d) => d.r + 34)) // leaves room for the label
      .on("tick", () => {
        link.attr("x1", (d) => d.source.x).attr("y1", (d) => d.source.y).attr("x2", (d) => d.target.x).attr("y2", (d) => d.target.y);
        node.attr("transform", (d) => `translate(${d.x},${d.y})`);
      });
    node.call(d3.drag()
      .on("start", (ev, d) => { if (!ev.active) sim.alphaTarget(0.3).restart(); d.fx = d.x; d.fy = d.y; })
      .on("drag", (ev, d) => { d.fx = ev.x; d.fy = ev.y; })
      .on("end", (ev, d) => { if (!ev.active) sim.alphaTarget(0); d.fx = null; d.fy = null; }));
  }, stop() { sim?.stop(); }, retheme() {} };
}

function friendsNetwork(stage, ctx) {
  const es = ctx.i18n.lang === "es";
  const nodes = [
    { id: "me", label: es ? "Yo" : "Me", r: 22, core: true },
    { id: "f1", label: es ? "Amigos" : "Friends", r: 14, note: { en: "People who shaped my thinking", es: "Personas que marcaron mi pensar" } },
    { id: "f2", label: "Ryutaro", r: 12, note: { en: "Roommate & great friend", es: "Compañero de depa y gran amigo" } },
    { id: "p1", label: es ? "Profesores" : "Professors", r: 14 },
    { id: "p2", label: es ? "Mentores" : "Mentors", r: 13 },
    { id: "k1", label: es ? "Conocimiento" : "Knowledge", r: 16, core: true, note: { en: "How knowledge itself is created", es: "Cómo se crea el conocimiento" } },
    { id: "b1", label: es ? "Banda" : "Band", r: 11 },
  ];
  const links = [["me","f1"],["me","f2"],["me","p1"],["me","p2"],["me","k1"],["me","b1"],["p1","k1"],["p2","k1"]]
    .map(([s, t]) => ({ source: s, target: t }));
  return forceNetwork(stage, ctx, nodes, links);
}

function researchNetwork(stage, ctx) {
  const es = ctx.i18n.lang === "es";
  const nodes = [
    { id: "ginia", label: "GINIA", r: 22, core: true, note: { en: "AI Research Group · UTEC", es: "Grupo de Investigación en IA · UTEC" } },
    { id: "urban", label: es ? "Análisis urbano" : "Urban analysis", r: 15, note: { en: "Where my research began", es: "Donde empezó mi investigación" } },
    { id: "cv", label: "Computer Vision", r: 15 },
    { id: "xai", label: "XAI", r: 13, note: { en: "Explainable AI", es: "IA explicable" } },
    { id: "rs", label: es ? "Sensado remoto" : "Remote sensing", r: 13 },
    { id: "q", label: es ? "Mejores preguntas" : "Better questions", r: 16, core: true, note: { en: "Research = asking better questions", es: "Investigar = formular mejores preguntas" } },
  ];
  const links = [["ginia","urban"],["ginia","cv"],["ginia","xai"],["ginia","rs"],["ginia","q"],["urban","q"],["cv","xai"]]
    .map(([s, t]) => ({ source: s, target: t }));
  return forceNetwork(stage, ctx, nodes, links);
}

/* ── 9 · etl-pipeline — flowing dots Extract → Transform → Load ──────────── */
function etlPipeline(stage, ctx) {
  const W = 620, H = 440, s = svg(stage, W, H), g = s.append("g");
  const es = ctx.i18n.lang === "es";
  const stages = [ { x: 110, l: "Extract" }, { x: 310, l: "Transform" }, { x: 510, l: "Load" } ];
  let raf;
  return { play() {
    g.selectAll("*").remove();
    const y = H / 2;
    g.append("line").attr("x1", stages[0].x).attr("x2", stages[2].x).attr("y1", y).attr("y2", y)
      .style("stroke", "var(--border-strong)").style("stroke-width", 2);
    const flow = g.append("g");
    stages.forEach((st, i) => {
      const node = g.append("g").attr("transform", `translate(${st.x},${y})`).style("opacity", 0);
      node.append("rect").attr("x", -46).attr("y", -30).attr("width", 92).attr("height", 60).attr("rx", 10)
        .style("fill", "var(--node)").style("stroke", "var(--accent)").style("stroke-width", 1.5);
      node.append("text").attr("text-anchor", "middle").attr("y", 5).style("font-size", "13px").style("font-weight", 600)
        .style("fill", "var(--text)").text(st.l);
      node.transition().delay(300 + i * 300).duration(500).style("opacity", 1);
    });
    const x0 = stages[0].x, x1 = stages[2].x;
    const dots = d3.range(7).map((i) => ({ p: i / 7 }));
    const sel = flow.selectAll("circle").data(dots).join("circle").attr("r", 4).attr("cy", y)
      .style("fill", "var(--accent)");
    if (REDUCED) { sel.attr("cx", (d) => x0 + d.p * (x1 - x0)); }
    else {
      let t0 = performance.now();
      const tick = (now) => {
        const dt = (now - t0) / 2600;
        sel.attr("cx", (d) => x0 + (((d.p + dt) % 1)) * (x1 - x0))
          .attr("r", (d) => 3 + Math.sin(((d.p + dt) % 1) * Math.PI) * 2);
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }
    g.append("text").attr("x", W / 2).attr("y", H - 18).attr("text-anchor", "middle").attr("class", "viz-mono")
      .style("opacity", 0).text(es ? "pipelines que sostienen el producto" : "pipelines that keep the product alive")
      .transition().delay(1400).duration(700).style("opacity", 1);
  }, stop() { cancelAnimationFrame(raf); }, retheme() {} };
}

/* ── 10 · courage-bloom — radial particle bloom ──────────────────────────── */
function courageBloom(stage, ctx) {
  const W = 560, H = 520, s = svg(stage, W, H);
  const g = s.append("g").attr("transform", `translate(${W / 2},${H / 2})`);
  const es = ctx.i18n.lang === "es";
  return { play() {
    g.selectAll("*").remove();
    const N = 120;
    const data = d3.range(N).map((i) => ({ a: (i / N) * Math.PI * 2 * 6, r: 30 + (i / N) * 210, i }));
    g.selectAll("circle").data(data).join("circle").attr("cx", 0).attr("cy", 0).attr("r", 2.4)
      .style("fill", (d) => d.i % 5 === 0 ? "var(--accent)" : "var(--text)")
      .style("opacity", 0)
      .transition().delay((d) => d.i * 12).duration(900).ease(d3.easeCubicOut)
      .attr("cx", (d) => Math.cos(d.a) * d.r).attr("cy", (d) => Math.sin(d.a) * d.r)
      .style("opacity", (d) => 0.8 - (d.i / N) * 0.55);
    g.append("text").attr("text-anchor", "middle").attr("y", 6).style("font-family", "var(--font-serif)")
      .style("font-size", "60px").style("font-weight", 700).style("fill", "var(--accent)").style("opacity", 0)
      .text("2025").transition().delay(700).duration(900).style("opacity", 1);
    g.append("text").attr("text-anchor", "middle").attr("y", H / 2 - 26).attr("class", "viz-mono").style("opacity", 0)
      .text(es ? "el año en que dejé de tener miedo" : "the year I stopped being afraid")
      .transition().delay(1500).duration(800).style("opacity", 1);
  }, retheme() {} };
}

/* ── 11 · sorting-bars — animated bubble/insertion sort ──────────────────── */
function sortingBars(stage, ctx) {
  const W = 600, H = 460, s = svg(stage, W, H), g = s.append("g");
  const N = 22, bw = (W - 40) / N;
  return { play() {
    g.selectAll("*").remove();
    let arr = d3.shuffle(d3.range(1, N + 1));
    const y = d3.scaleLinear().domain([0, N]).range([H - 40, 30]);
    const bars = g.selectAll("rect").data(arr.map((v, i) => ({ v, i }))).join("rect")
      .attr("x", (d) => 20 + d.i * bw).attr("width", bw - 3).attr("rx", 2)
      .attr("y", (d) => y(d.v)).attr("height", (d) => H - 40 - y(d.v))
      .style("fill", "var(--surface-2)").style("stroke", "var(--accent)").style("stroke-width", 1);
    // produce swap steps (selection sort)
    const steps = []; const a = arr.slice();
    for (let i = 0; i < a.length; i++) { let mi = i; for (let j = i + 1; j < a.length; j++) if (a[j] < a[mi]) mi = j; if (mi !== i) { [a[i], a[mi]] = [a[mi], a[i]]; steps.push([i, mi]); } }
    let order = arr.slice();
    steps.forEach((sw, k) => setTimeout(() => {
      [order[sw[0]], order[sw[1]]] = [order[sw[1]], order[sw[0]]];
      g.selectAll("rect").data(order.map((v, i) => ({ v, i })))
        .transition().duration(180).attr("y", (d) => y(d.v)).attr("height", (d) => H - 40 - y(d.v))
        .style("fill", (d, i) => i === sw[0] || i === sw[1] ? "var(--accent)" : "var(--surface-2)")
        .transition().duration(160).style("fill", "var(--surface-2)");
    }, 500 + k * 160));
    setTimeout(() => g.selectAll("rect").transition().duration(500).style("fill", "var(--accent)").style("opacity", 0.5), 500 + steps.length * 160 + 200);
    g.append("text").attr("x", W / 2).attr("y", H - 10).attr("text-anchor", "middle").attr("class", "viz-mono")
      .text(ctx.i18n.lang === "es" ? "Análisis y Diseño de Algoritmos" : "Analysis & Design of Algorithms");
  }, retheme() {} };
}

/* ── 13 · hackathon-bubbles ──────────────────────────────────────────────── */
function hackathonBubbles(stage, ctx) {
  const W = 600, H = 520, s = svg(stage, W, H), g = s.append("g");
  const es = ctx.i18n.lang === "es";
  const data = [
    { n: "Frank Arnott", v: 30, note: { en: "Finalist · PDAC, Toronto", es: "Finalista · PDAC, Toronto" } },
    { n: "Disrupton", v: 30, note: { en: "Innovation · 48h", es: "Innovación · 48h" } },
    { n: "Datafest", v: 26, note: { en: "Data & ML", es: "Datos & ML" } },
    { n: "EnergIA", v: 24, note: { en: "Energy + AI", es: "Energía + IA" } },
    { n: es ? "Colaboración" : "Collaboration", v: 18 },
    { n: es ? "Presión" : "Pressure", v: 16 },
    { n: es ? "Aprendizaje" : "Learning", v: 20 },
  ];
  return { play() {
    g.selectAll("*").remove();
    const root = d3.pack().size([W, H]).padding(8)(d3.hierarchy({ children: data }).sum((d) => d.v));
    const node = g.selectAll("g").data(root.leaves()).join("g")
      .attr("transform", (d) => `translate(${d.x},${d.y})`).style("opacity", 0).style("cursor", "pointer");
    node.append("circle").attr("r", 0)
      .style("fill", (d, i) => i < 4 ? "var(--accent)" : "var(--surface-2)").style("opacity", (d, i) => i < 4 ? 0.85 : 1)
      .style("stroke", "var(--accent)").style("stroke-width", 1.2)
      .transition().delay((_, i) => i * 130).duration(900).ease(d3.easeElasticOut.amplitude(0.8)).attr("r", (d) => d.r);
    node.append("text").attr("text-anchor", "middle").attr("dy", 4).style("font-size", (d) => `${Math.min(d.r / 3.4, 15)}px`)
      .style("font-weight", 600).style("fill", (d, i) => i < 4 ? "var(--bg)" : "var(--text)").text((d) => d.data.n);
    node.transition().delay((_, i) => i * 130).duration(400).style("opacity", 1);
    node.on("mousemove", (ev, d) => d.data.note && showTip(`<strong>${d.data.n}</strong><br>${ctx.i18n.t(d.data.note)}`, ev)).on("mouseleave", hideTip);
  }, retheme() {} };
}

/* ── 14 · driving-world — moving road + trajectory (immersive overlay) ───── */
function drivingWorld(stage, ctx) {
  const W = 620, H = 140, s = svg(stage, W, H), g = s.append("g");
  let raf;
  return { play() {
    g.selectAll("*").remove();
    const lanes = 3;
    const dashes = g.append("g");
    const segs = d3.range(40);
    if (REDUCED) {
      for (let l = 0; l < lanes; l++) { const yy = 30 + l * 40;
        dashes.selectAll(`line.l${l}`).data(segs).join("line").attr("class", `l${l}`)
          .attr("x1", (d) => d * 40).attr("x2", (d) => d * 40 + 22).attr("y1", yy).attr("y2", yy)
          .style("stroke", l === 1 ? "var(--accent)" : "var(--text)").style("stroke-width", l === 1 ? 2.5 : 1.5)
          .style("opacity", l === 1 ? 0.9 : 0.4); }
      return;
    }
    let t0 = performance.now();
    const tick = (now) => {
      const off = ((now - t0) / 30) % 40;
      for (let l = 0; l < lanes; l++) {
        const y = 30 + l * 40;
        dashes.selectAll(`line.l${l}`).data(segs).join("line").attr("class", `l${l}`)
          .attr("x1", (d) => ((d * 40 - off) % (W + 40))).attr("x2", (d) => ((d * 40 - off) % (W + 40)) + 22)
          .attr("y1", y).attr("y2", y).style("stroke", l === 1 ? "var(--accent)" : "var(--text)")
          .style("stroke-width", l === 1 ? 2.5 : 1.5).style("opacity", l === 1 ? 0.9 : 0.4);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }, stop() { cancelAnimationFrame(raf); }, retheme() {} };
}

/* ── 15 · automation-bots — cascading task completion grid ───────────────── */
function automationBots(stage, ctx) {
  const W = 600, H = 500, s = svg(stage, W, H), g = s.append("g");
  const cols = 6, rows = 6, cw = W / cols, ch = (H - 50) / rows;
  return { play() {
    g.selectAll("*").remove();
    const cells = d3.range(cols * rows).map((i) => ({ i, c: i % cols, r: (i / cols) | 0 }));
    const node = g.selectAll("g").data(cells).join("g")
      .attr("transform", (d) => `translate(${d.c * cw + cw / 2},${d.r * ch + ch / 2})`).style("opacity", 0);
    node.append("rect").attr("x", -cw / 2 + 6).attr("y", -ch / 2 + 6).attr("width", cw - 12).attr("height", ch - 12)
      .attr("rx", 8).style("fill", "var(--surface-2)").style("stroke", "var(--border)");
    node.append("path").attr("d", "M-9,0 L-3,7 L10,-8").attr("fill", "none").style("stroke", "var(--accent)")
      .style("stroke-width", 2.5).style("stroke-linecap", "round").style("stroke-linejoin", "round")
      .attr("stroke-dasharray", 30).attr("stroke-dashoffset", 30);
    node.transition().delay((d) => d.i * 70).duration(300).style("opacity", 1)
      .select(function () { return this.parentNode; });
    node.select("path").transition().delay((d) => 200 + d.i * 70).duration(400).attr("stroke-dashoffset", 0);
    node.select("rect").transition().delay((d) => 200 + d.i * 70).duration(400).style("stroke", "var(--accent)");
    g.append("text").attr("x", W / 2).attr("y", H - 14).attr("text-anchor", "middle").attr("class", "viz-mono")
      .style("opacity", 0).text(ctx.i18n.lang === "es" ? "bots de automatización · multi-sector" : "automation bots · multi-sector")
      .transition().delay(cols * rows * 70).duration(600).style("opacity", 1);
  }, retheme() {} };
}

/* ── 16 · risk-ab — A/B comparison bars ──────────────────────────────────── */
function riskAB(stage, ctx) {
  const W = 600, H = 480, m = { t: 40, b: 60 }, s = svg(stage, W, H), g = s.append("g");
  const es = ctx.i18n.lang === "es";
  const groups = [ { l: es ? "Control (A)" : "Control (A)", v: 0.41 }, { l: es ? "Modelo (B)" : "Model (B)", v: 0.68 } ];
  return { play() {
    g.selectAll("*").remove();
    const bw = 120, gap = 120, x0 = W / 2 - bw - gap / 2;
    const y = d3.scaleLinear().domain([0, 1]).range([H - m.b, m.t]);
    g.append("line").attr("x1", 40).attr("x2", W - 40).attr("y1", y(0)).attr("y2", y(0)).style("stroke", "var(--border)");
    groups.forEach((gr, i) => {
      const x = x0 + i * (bw + gap);
      g.append("rect").attr("x", x).attr("width", bw).attr("rx", 6).attr("y", y(0)).attr("height", 0)
        .style("fill", i === 1 ? "var(--accent)" : "var(--surface-2)").style("stroke", "var(--accent)").style("stroke-width", 1.5)
        .transition().delay(400 + i * 300).duration(1100).ease(d3.easeCubicOut)
        .attr("y", y(gr.v)).attr("height", y(0) - y(gr.v));
      g.append("text").attr("x", x + bw / 2).attr("y", H - 30).attr("text-anchor", "middle").attr("class", "viz-label").text(gr.l);
      const val = g.append("text").attr("x", x + bw / 2).attr("y", y(gr.v) - 12).attr("text-anchor", "middle")
        .attr("class", "viz-strong").style("font-size", "20px").style("opacity", 0);
      val.transition().delay(400 + i * 300).duration(200).style("opacity", 1);
      countUp(val.node(), gr.v * 100, { dur: 1100, suffix: "%" });
    });
    g.append("text").attr("x", W / 2).attr("y", 24).attr("text-anchor", "middle").attr("class", "viz-mono")
      .text(es ? "A/B testing · modelos de riesgo" : "A/B testing · risk models");
  }, retheme() {} };
}

/* ── 17 · fgv-topics — Lima→Rio arc + topic nodes ────────────────────────── */
function fgvTopics(stage, ctx) {
  const W = 620, H = 540, s = svg(stage, W, H), g = s.append("g");
  return { play() {
    g.selectAll("*").remove();
    dottedField(g, W, H * 0.55);
    const ag = g.append("g");
    arc(ag, W, H * 0.55, "lima", "rio", { delay: 300 });
    const topics = ctx.data.topics;
    const ty = H * 0.62, tw = W / topics.length;
    topics.forEach((t, i) => {
      const node = g.append("g").attr("transform", `translate(${tw * i + tw / 2},${ty + (i % 2) * 70})`).style("opacity", 0);
      node.append("rect").attr("x", -tw / 2 + 8).attr("y", -22).attr("width", tw - 16).attr("height", 44).attr("rx", 10)
        .style("fill", "var(--surface-2)").style("stroke", "var(--accent)").style("stroke-width", 1.2);
      node.append("text").attr("text-anchor", "middle").attr("y", 5).style("font-size", "12px").style("font-weight", 600)
        .style("fill", "var(--text)").text(t);
      node.transition().delay(2200 + i * 200).duration(600).style("opacity", 1);
    });
  }, retheme() {} };
}

/* ── 18 · pub-tree — P1 published, P2–P4 branches ────────────────────────── */
function pubTree(stage, ctx) {
  const W = 620, H = 560, s = svg(stage, W, H), g = s.append("g");
  return { play() {
    g.selectAll("*").remove();
    const root = { x: W / 2, y: 70 }, branches = g.append("g");
    g.append("circle").attr("cx", root.x).attr("cy", root.y).attr("r", 0)
      .style("fill", "var(--accent)").transition().duration(600).ease(d3.easeBackOut).attr("r", 9);
    g.append("text").attr("x", root.x).attr("y", root.y - 20).attr("text-anchor", "middle").attr("class", "viz-strong")
      .style("font-size", "13px").text(ctx.i18n.lang === "es" ? "Investigación · UTEC" : "Research · UTEC");
    const PUBS = ctx.publications;
    const bw = (W - 60) / PUBS.length;
    PUBS.forEach((p, i) => {
      const x = 30 + bw * i + bw / 2, y = 230 + (i % 2) * 150;
      const published = p.status === "published";
      const path = `M${root.x},${root.y + 8} C${root.x},${(root.y + y) / 2} ${x},${(root.y + y) / 2} ${x},${y - 34}`;
      const line = branches.append("path").attr("d", path).attr("fill", "none")
        .style("stroke", published ? "var(--accent)" : "var(--border-strong)").style("stroke-width", published ? 2.5 : 1.5)
        .style("stroke-dasharray", published ? "none" : "4 4");
      const len = line.node().getTotalLength();
      line.attr("stroke-dasharray", published ? len : "4 4").attr("stroke-dashoffset", published ? len : 0)
        .transition().delay(500 + i * 250).duration(900).attr("stroke-dashoffset", 0);
      const node = g.append("g").attr("transform", `translate(${x},${y})`).style("opacity", 0).style("cursor", "pointer");
      node.append("circle").attr("r", published ? 30 : 24)
        .style("fill", published ? "var(--accent)" : "var(--node)").style("opacity", published ? 1 : 1)
        .style("stroke", "var(--accent)").style("stroke-width", 1.5);
      node.append("text").attr("text-anchor", "middle").attr("y", 5).style("font-size", "15px").style("font-weight", 700)
        .style("fill", published ? "var(--bg)" : "var(--accent)").text(p.id);
      node.append("text").attr("text-anchor", "middle").attr("y", published ? 62 : 44).attr("class", "viz-label")
        .style("font-size", "10.5px").text(p.venue);
      node.on("mousemove", (ev) => showTip(`<strong>${p.id}</strong> · ${ctx.i18n.t(p.title)}`, ev)).on("mouseleave", hideTip);
      node.transition().delay(900 + i * 250).duration(600).style("opacity", 1);
      if (published) node.append("circle").attr("r", 30).attr("fill", "none").style("stroke", "var(--accent)").style("opacity", 0.5)
        .append("animate").attr("attributeName", "r").attr("values", "30;44").attr("dur", "2.2s").attr("repeatCount", "indefinite");
    });
  }, retheme() {} };
}

/* ── 19 · door-map — Lima→Vancouver arc + an opening door ────────────────── */
function doorMap(stage, ctx) {
  const W = 620, H = 540, s = svg(stage, W, H), g = s.append("g");
  const es = ctx.i18n.lang === "es";
  return { play() {
    g.selectAll("*").remove();
    dottedField(g, W, H * 0.6);
    arc(g, W, H * 0.6, "lima", "vancouver", { delay: 300, color: "var(--accent-2)" });
    // a door that opens (door = closed rect → ajar)
    const dx = W / 2, dy = H - 120;
    const frame = g.append("g").attr("transform", `translate(${dx},${dy})`).style("opacity", 0);
    frame.append("rect").attr("x", -42).attr("y", -90).attr("width", 84).attr("height", 110).attr("rx", 4)
      .style("fill", "none").style("stroke", "var(--accent)").style("stroke-width", 2);
    const door = frame.append("g").attr("transform-origin", "-42px -90px");
    door.append("rect").attr("x", -42).attr("y", -90).attr("width", 84).attr("height", 110).attr("rx", 4)
      .style("fill", "var(--surface-2)").style("stroke", "var(--accent)").style("stroke-width", 1.5);
    door.append("circle").attr("cx", 30).attr("cy", -34).attr("r", 3).style("fill", "var(--accent)");
    frame.transition().delay(2400).duration(600).style("opacity", 1);
    door.transition().delay(3000).duration(1400).ease(d3.easeCubicInOut)
      .attrTween("transform", () => (t) => `scale(${1 - 0.85 * t},1)`);
    // light from behind
    frame.insert("rect", ":first-child").attr("x", -42).attr("y", -90).attr("width", 84).attr("height", 110).attr("rx", 4)
      .style("fill", "var(--accent)").style("opacity", 0)
      .transition().delay(3000).duration(1400).style("opacity", 0.22);
    g.append("text").attr("x", W / 2).attr("y", H - 16).attr("text-anchor", "middle").attr("class", "viz-mono").style("opacity", 0)
      .text(es ? "las puertas solo cambian de forma" : "doors merely change shape")
      .transition().delay(4200).duration(800).style("opacity", 1);
  }, retheme() {} };
}

/* ── 20 · cv-detect — a camera feed with live detections and an alert ───── */
function cvDetect(stage, ctx) {
  const W = 620, H = 470, s = svg(stage, W, H), g = s.append("g");
  const F = { x: 30, y: 40, w: W - 60, h: 330 };
  let raf;
  return { play() {
    const es = ctx.i18n.lang === "es";
    g.selectAll("*").remove();
    cancelAnimationFrame(raf);
    // camera frame + REC marker
    g.append("rect").attr("x", F.x).attr("y", F.y).attr("width", F.w).attr("height", F.h).attr("rx", 10)
      .style("fill", "var(--surface-2)").style("stroke", "var(--border-strong)");
    for (let i = 1; i < 6; i++) g.append("line").attr("x1", F.x).attr("x2", F.x + F.w).attr("y1", F.y + (F.h / 6) * i).attr("y2", F.y + (F.h / 6) * i)
      .style("stroke", "var(--border)").style("opacity", 0.6);
    g.append("circle").attr("cx", F.x + 18).attr("cy", F.y + 18).attr("r", 5).style("fill", "#e5484d")
      .append("animate").attr("attributeName", "opacity").attr("values", "1;0.2;1").attr("dur", "1.6s").attr("repeatCount", "indefinite");
    g.append("text").attr("x", F.x + 30).attr("y", F.y + 22).attr("class", "viz-mono no-halo").style("font-size", "11px").text("CAM 03 · LIVE");
    // restricted zone
    const Z = { x: F.x + F.w * 0.62, y: F.y + 30, w: F.w * 0.33, h: F.h - 60 };
    g.append("rect").attr("x", Z.x).attr("y", Z.y).attr("width", Z.w).attr("height", Z.h).attr("rx", 6)
      .style("fill", "var(--accent)").style("opacity", 0.07).style("stroke", "var(--accent)").style("stroke-dasharray", "6 5");
    g.append("text").attr("x", Z.x + 8).attr("y", Z.y + 16).attr("class", "viz-mono no-halo").style("font-size", "10px")
      .text(es ? "zona restringida" : "restricted zone");
    const people = d3.range(4).map((i) => ({ i, x: F.x + 60 + i * 95, y: F.y + 120 + (i % 2) * 90, vx: 0.35 + i * 0.12, ph: i * 1.7 }));
    const boxes = g.append("g");
    const alert = g.append("g").attr("transform", `translate(${W / 2},${F.y + F.h + 44})`).style("opacity", 0);
    alert.append("rect").attr("x", -150).attr("y", -18).attr("width", 300).attr("height", 34).attr("rx", 17)
      .style("fill", "var(--accent)");
    alert.append("text").attr("text-anchor", "middle").attr("y", 4).style("font-size", "12px").style("font-weight", 700)
      .style("fill", "var(--bg)").text(es ? "⚠ alerta: ingreso a zona restringida" : "⚠ alert: restricted-zone entry");
    const draw = (t) => {
      people.forEach((p) => {
        p.x += p.vx; if (p.x > F.x + F.w - 50) p.x = F.x + 20;
        p.cy = p.y + Math.sin(t * 1.2 + p.ph) * 14;
      });
      const inZone = (p) => p.x + 18 > Z.x && p.x < Z.x + Z.w;
      const sel = boxes.selectAll("g").data(people, (d) => d.i).join((en) => {
        const n = en.append("g");
        n.append("circle").attr("class", "dot").attr("r", 7).style("fill", "var(--text-soft)");
        n.append("rect").attr("class", "bb").attr("rx", 3).attr("width", 36).attr("height", 70).attr("x", -18).attr("y", -20).style("fill", "none").style("stroke-width", 1.6);
        n.append("text").attr("class", "lab").attr("x", -18).attr("y", -26).style("font-size", "10px").style("font-family", "var(--font-mono)");
        return n;
      });
      sel.attr("transform", (d) => `translate(${d.x},${d.cy})`);
      sel.select(".bb").style("stroke", (d) => inZone(d) ? "#e5484d" : "var(--accent)");
      sel.select(".lab").style("fill", (d) => inZone(d) ? "#e5484d" : "var(--accent)")
        .text((d) => `${es ? "persona" : "person"} ${(0.9 + ((d.i * 37) % 9) / 100).toFixed(2)}`);
      alert.style("opacity", people.some(inZone) ? 1 : 0.25);
    };
    if (REDUCED) { draw(0); return; }
    const t0 = performance.now();
    const tick = (now) => { draw((now - t0) / 1000); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
  }, stop() { cancelAnimationFrame(raf); }, retheme() {} };
}

/* ── 21 · research-lines — 3 parallel flowing streams ────────────────────── */
function researchLines(stage, ctx) {
  const W = 620, H = 460, s = svg(stage, W, H), g = s.append("g");
  const es = ctx.i18n.lang === "es";
  const labels = es
    ? ["Visión computacional", "IA biomédica", "Analítica visual"]
    : ["Computer vision", "Biomedical AI", "Visual analytics"];
  let raf;
  return { play() {
    g.selectAll("*").remove();
    const ys = [120, 230, 340];
    const paths = ys.map((y, i) => {
      const p = g.append("path").attr("fill", "none").style("stroke", "var(--accent)")
        .style("stroke-width", 2.4).style("opacity", 0.4 + i * 0.2);
      g.append("text").attr("x", 8).attr("y", y - 24 - i * 4).attr("class", "viz-label").style("font-size", "12px")
        .style("opacity", 0).text(labels[i]).transition().delay(600 + i * 250).duration(700).style("opacity", 1);
      g.append("circle").attr("r", 5).attr("cy", y).attr("cx", W - 24).style("fill", "var(--accent)");
      return { p, y };
    });
    const drawAt = (t) => paths.forEach((o, i) => {
      const d = d3.range(0, W - 20, 8).map((x) => [x, o.y + Math.sin(x * 0.03 + t * 1.5 + i) * (10 + i * 4)]);
      o.p.attr("d", d3.line().curve(d3.curveBasis)(d));
    });
    if (REDUCED) { drawAt(0); }
    else {
      let t0 = performance.now();
      const tick = (now) => { drawAt((now - t0) / 1000); raf = requestAnimationFrame(tick); };
      raf = requestAnimationFrame(tick);
    }
    g.append("text").attr("x", W / 2).attr("y", H - 14).attr("text-anchor", "middle").attr("class", "viz-mono")
      .text(es ? "3 líneas de investigación activas" : "3 active research lines");
  }, stop() { cancelAnimationFrame(raf); }, retheme() {} };
}

/* ── 21 · honor-milestone — counters + medal ─────────────────────────────── */
function honorMilestone(stage, ctx) {
  const W = 600, H = 500, s = svg(stage, W, H), g = s.append("g");
  const es = ctx.i18n.lang === "es";
  return { play() {
    g.selectAll("*").remove();
    const medal = g.append("g").attr("transform", `translate(${W / 2},150)`);
    medal.append("circle").attr("r", 62).style("fill", "var(--accent)").style("opacity", 0.12);
    medal.append("circle").attr("r", 62).attr("fill", "none").style("stroke", "var(--accent)").style("stroke-width", 3)
      .attr("stroke-dasharray", 390).attr("stroke-dashoffset", 390).transition().duration(1400).attr("stroke-dashoffset", 0);
    medal.append("text").attr("text-anchor", "middle").attr("y", -2).style("font-family", "var(--font-serif)")
      .style("font-weight", 700).style("font-size", "30px").style("fill", "var(--accent)").style("opacity", 0)
      .transition().delay(300).duration(200).style("opacity", 1).each(function () { countUp(this, 18.21, { decimals: 2, dur: 1600 }); });
    medal.append("text").attr("text-anchor", "middle").attr("y", 22).attr("class", "viz-mono").text("/ 20");
    medal.append("text").attr("text-anchor", "middle").attr("y", 92).attr("class", "viz-label")
      .text(es ? "Promedio del último semestre · Dean's List" : "Last-semester GPA · Dean's List");

    const stats = [ { v: 2, suf: es ? "º / 125" : "nd / 125", l: es ? "Puesto · dos años seguidos" : "Rank · two years running" },
                    { v: 3, suf: "", l: es ? "Publicaciones · VISAPP · CCIS · VIS" : "Publications · VISAPP · CCIS · VIS" } ];
    stats.forEach((st, i) => {
      const x = W / 2 + (i === 0 ? -130 : 130), y = 350;
      const num = g.append("text").attr("x", x).attr("y", y).attr("text-anchor", "middle").style("font-family", "var(--font-serif)")
        .style("font-weight", 700).style("font-size", "44px").style("fill", "var(--text)").style("opacity", 0);
      num.transition().delay(700 + i * 200).duration(200).style("opacity", 1)
        .each(function () { countUp(this, st.v, { dur: 1200, suffix: st.suf }); });
      g.append("text").attr("x", x).attr("y", y + 26).attr("text-anchor", "middle").attr("class", "viz-label")
        .style("font-size", "11px").style("opacity", 0).text(st.l)
        .transition().delay(1400 + i * 200).duration(600).style("opacity", 1);
    });
  }, retheme() {} };
}

/* ── 22 · journey-line — the whole non-linear life path ──────────────────── */
function journeyLine(stage, ctx) {
  const W = 620, H = 540, s = svg(stage, W, H), g = s.append("g");
  const es = ctx.i18n.lang === "es";
  return { play() {
    g.selectAll("*").remove();
    const stops = es
      ? ["Abancay","Matemáticas","Música","Docencia","UTEC","Investigación","Publicaciones","Hoy"]
      : ["Abancay","Mathematics","Music","Teaching","UTEC","Research","Publications","Today"];
    const pts = stops.map((_, i) => {
      const t = i / (stops.length - 1);
      return [60 + t * (W - 120), H / 2 + Math.sin(t * Math.PI * 3) * (120 - t * 40)];
    });
    const line = d3.line().curve(d3.curveCatmullRom.alpha(0.6));
    const p = g.append("path").datum(pts).attr("d", line).attr("fill", "none")
      .style("stroke", "var(--accent)").style("stroke-width", 2.5);
    const len = p.node().getTotalLength();
    p.attr("stroke-dasharray", len).attr("stroke-dashoffset", len)
      .transition().duration(3000).ease(d3.easeCubicInOut).attr("stroke-dashoffset", 0);
    pts.forEach((pt, i) => {
      const node = g.append("g").attr("transform", `translate(${pt[0]},${pt[1]})`).style("opacity", 0);
      node.append("circle").attr("r", i === pts.length - 1 ? 7 : 4.5).style("fill", i === pts.length - 1 ? "var(--accent)" : "var(--bg)")
        .style("stroke", "var(--accent)").style("stroke-width", 2);
      // put each label on the open side of the curve
      const a = pts[i - 1] || pt, b = pts[i + 1] || pt, slope = (b[1] - a[1]) / (b[0] - a[0]);
      const steep = Math.abs(slope) > 0.6 && i > 0 && i < pts.length - 1;
      const up = steep ? slope > 0 : pt[1] <= (a[1] + b[1]) / 2;
      node.append("text").attr("x", steep ? 11 : 0).attr("y", steep ? (up ? -6 : 14) : (up ? -14 : 24))
        .attr("text-anchor", steep ? "start" : "middle").attr("class", "viz-label")
        .style("font-size", "11px").text(stops[i]);
      node.transition().delay(400 + (i / pts.length) * 2800).duration(500).style("opacity", 1);
    });
    g.append("text").attr("x", W / 2).attr("y", H - 14).attr("text-anchor", "middle").attr("class", "viz-mono").style("opacity", 0)
      .text(es ? "la vida no es una línea recta" : "life is not a straight line")
      .transition().delay(3200).duration(900).style("opacity", 1);
  }, retheme() {} };
}

/* ── Hero constellation (skills as a living star map) ─────────────────────── */
export function heroConstellation(container, skills) {
  const root = d3.select(container).append("svg").attr("width", "100%").attr("height", "100%");
  const hero = container.parentElement;
  let timer;

  /* Everything the words must stay clear of, in container coordinates */
  function obstacles(pad) {
    const o = container.getBoundingClientRect();
    const box = (r, dy = o.top) => ({ l: r.left - o.left - pad, r: r.right - o.left + pad, t: r.top - dy - pad, b: r.bottom - dy + pad });
    const out = [];
    hero.querySelectorAll(".hero__photo, .hero__tagline, .hero__stat").forEach((e) => out.push(box(e.getBoundingClientRect())));
    hero.querySelectorAll(".hero__name .ln").forEach((e) => {
      const q = document.createRange(); q.selectNodeContents(e.firstElementChild || e);
      const w = q.getBoundingClientRect(), v = e.getBoundingClientRect();
      out.push(box({ left: w.left, right: w.right, top: v.top, bottom: v.bottom }));
    });
    document.querySelectorAll(".topbar__controls, #scroll-hint").forEach((e) => out.push(box(e.getBoundingClientRect(), 0)));
    return out;
  }

  function layout() {
    timer?.stop();
    root.selectAll("*").remove();
    const W = container.clientWidth, H = container.clientHeight;
    if (!W || !H) return;
    const small = W < 700, edge = small ? 10 : 26, blocks = obstacles(small ? 10 : 24);
    const g = root.attr("viewBox", `0 0 ${W} ${H}`).append("g");
    const gl = g.append("g"), gn = g.append("g");
    const hits = (p, q, m = 0) => p.l < q.r + m && p.r > q.l - m && p.t < q.b + m && p.b > q.t - m;
    const placed = [];

    [...skills].sort((p, q) => q.w - p.w).forEach((d) => {
      const r = d.w * 1.7, fs = (small ? 8 : 9) + d.w * 1.6;
      const n = gn.append("g");
      n.append("circle").attr("r", r).style("fill", "var(--accent)").style("opacity", 0.3 + d.w * 0.1);
      const tx = n.append("text").attr("x", r + 5).attr("y", fs * 0.35).style("font-size", `${fs}px`)
        .style("fill", "var(--text-soft)").style("opacity", 0.6).text(d.name);
      const w = r + 5 + tx.node().getComputedTextLength();
      const kin = placed.filter((q) => q.group === d.group);
      let best = null, bestScore = Infinity;
      for (let k = 0; k < 260; k++) {
        const x = edge + r + Math.random() * (W - 2 * edge - r - w), y = edge + fs + Math.random() * (H - 2 * edge - 2 * fs);
        const bb = { l: x - r - 4, r: x + w + 4, t: y - fs * 0.7 - 4, b: y + fs * 0.7 + 4 };
        if (blocks.some((q) => hits(bb, q)) || placed.some((q) => hits(bb, q.bb, small ? 6 : 16))) continue;
        const near = kin.length ? Math.min(...kin.map((q) => Math.hypot(q.x - x, q.y - y))) : 0;
        const crowd = placed.length ? Math.min(...placed.map((q) => Math.hypot(q.x - x, q.y - y))) : 999;
        // research and life on the left, code and data on the right
        const wrongSide = !small && (d.group % 2 ? x + w > W / 2 : x < W / 2);
        const score = (wrongSide ? 400 : 0) + Math.abs(near - 130) - Math.min(crowd, 170);
        if (score < bestScore) { bestScore = score; best = { x, y, bb }; }
      }
      if (!best) { n.remove(); return; } // no free spot: leave it out rather than cover the text
      placed.push({ ...d, ...best, n, ph: Math.random() * 6.28 });
    });

    /* Link neighbours of the same group, only where the line crosses nothing */
    const clear = (p, q) => d3.range(0.04, 0.97, 0.03).every((t) => {
      const x = p.x + (q.x - p.x) * t, y = p.y + (q.y - p.y) * t, pt = { l: x, r: x, t: y, b: y };
      return !blocks.some((z) => hits(pt, z)) && !placed.some((z) => z !== p && z !== q && hits(pt, z.bb))
        && !(t > 0.1 && hits(pt, q.bb) && q.x < x - 8) && !(t < 0.9 && hits(pt, p.bb) && p.x < x - 8);
    });
    const links = [];
    placed.forEach((p, i) => placed.slice(i + 1).forEach((q) => {
      if (p.group === q.group && Math.hypot(p.x - q.x, p.y - q.y) < 260 && clear(p, q))
        links.push({ p, q, el: gl.append("line").style("stroke", "var(--accent)").style("opacity", 0.16) });
    }));

    const draw = (t) => {
      placed.forEach((p) => { p.dx = Math.sin(t / 2600 + p.ph) * 3; p.dy = Math.cos(t / 3100 + p.ph) * 3; p.n.attr("transform", `translate(${p.x + p.dx},${p.y + p.dy})`); });
      links.forEach(({ p, q, el }) => el.attr("x1", p.x + p.dx).attr("y1", p.y + p.dy).attr("x2", q.x + q.dx).attr("y2", q.y + q.dy));
    };
    draw(0);
    if (!REDUCED) timer = d3.timer((t) => { if (window.scrollY < window.innerHeight) draw(t); });
  }

  /* Re-plan once fonts are in, and whenever the size or language changes the text */
  let wait;
  const later = () => { clearTimeout(wait); wait = setTimeout(layout, 180); };
  (document.fonts?.ready || Promise.resolve()).then(later);
  new ResizeObserver(later).observe(hero.querySelector(".hero__inner"));
  window.addEventListener("resize", later);
  return { retheme() {} };
}

/* ── Dispatcher ──────────────────────────────────────────────────────────── */
const REGISTRY = {
  "map-origin": mapOrigin, "math-medal": mathMedal, "hex-edit": hexEdit, "growth-line": growthLine,
  "teaching-spread": teachingSpread, "waveform": waveform, "accel-path": accelPath, "decision-fork": decisionFork,
  "friends-network": friendsNetwork, "etl-pipeline": etlPipeline, "courage-bloom": courageBloom,
  "sorting-bars": sortingBars, "research-network": researchNetwork, "hackathon-bubbles": hackathonBubbles,
  "driving-world": drivingWorld, "automation-bots": automationBots, "risk-ab": riskAB, "fgv-topics": fgvTopics,
  "pub-tree": pubTree, "door-map": doorMap, "cv-detect": cvDetect, "research-lines": researchLines, "honor-milestone": honorMilestone,
  "journey-line": journeyLine,
};

export function createViz(key, stage, ctx) {
  const factory = REGISTRY[key];
  if (!factory) { console.warn("Unknown viz:", key); return null; }
  return factory(stage, ctx);
}
