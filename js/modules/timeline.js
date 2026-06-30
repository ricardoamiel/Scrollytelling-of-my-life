/* =============================================================================
   timeline.js — pinned vertical timeline on the left rail (D3).
   Renders year ticks, a progress line, and highlights the active chapter.
   ========================================================================== */

export class TimelineRail {
  constructor(svgEl, years, i18n) {
    this.svg = d3.select(svgEl);
    this.years = years;
    this.i18n = i18n;
    this.nodes = null;
  }

  render() {
    const rail = this.svg.node().parentNode;
    const W = rail.clientWidth, H = rail.clientHeight;
    const top = H * 0.16, bottom = H * 0.84;
    this.svg.selectAll("*").remove();
    const x = W - 34;

    const y = d3.scalePoint().domain(this.years.map((d) => d.year)).range([top, bottom]);
    this.y = y; this.x = x;

    // axis
    this.svg.append("line").attr("class", "tl-axis").attr("x1", x).attr("x2", x).attr("y1", top).attr("y2", bottom);
    // progress overlay
    this.progress = this.svg.append("line").attr("class", "tl-progress")
      .attr("x1", x).attr("x2", x).attr("y1", top).attr("y2", bottom)
      .attr("stroke-dasharray", bottom - top).attr("stroke-dashoffset", bottom - top);
    this._len = bottom - top; this._top = top;

    const g = this.svg.selectAll("g.tl-item").data(this.years).join("g").attr("class", "tl-item")
      .attr("transform", (d) => `translate(0,${y(d.year)})`);
    g.append("text").attr("class", "tl-label").attr("x", 8).attr("y", -7).text((d) => this.i18n.t(d.label));
    g.append("text").attr("class", "tl-year").attr("x", 8).attr("y", 11).text((d) => d.year);
    g.append("circle").attr("class", "tl-node").attr("cx", x).attr("r", 4)
      .on("click", (_, d) => { const target = document.querySelector(`[data-tl-year="${d.year}"]`); target?.scrollIntoView({ behavior: "smooth", block: "center" }); });
    this.nodes = g;
  }

  /** Highlight the timeline for the active year and set progress fraction. */
  update(activeYear, fraction) {
    if (!this.nodes) return;
    this.nodes.select(".tl-node")
      .classed("is-active", (d) => d.year === activeYear)
      .classed("is-past", (d) => d.year < activeYear)
      .attr("r", (d) => d.year === activeYear ? 6.5 : 4);
    this.nodes.select(".tl-year").classed("is-active", (d) => d.year === activeYear);
    this.nodes.select(".tl-label").classed("is-active", (d) => d.year === activeYear);
    this.progress.attr("stroke-dashoffset", this._len * (1 - Math.max(0, Math.min(1, fraction))));
  }

  retranslate() {
    if (!this.nodes) return;
    this.nodes.select(".tl-label").text((d) => this.i18n.t(d.label));
  }
}
