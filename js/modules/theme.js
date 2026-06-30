/* theme.js — runtime dark/light switching, persisted in LocalStorage. */

const STORAGE_KEY = "ricardo-cv-theme";

export class Theme {
  constructor() {
    this.listeners = [];
    const saved = localStorage.getItem(STORAGE_KEY);
    const prefersLight = window.matchMedia?.("(prefers-color-scheme: light)").matches;
    this.current = saved || (prefersLight ? "light" : "dark");
    document.documentElement.setAttribute("data-theme", this.current);
  }

  onChange(fn) { this.listeners.push(fn); }

  set(theme) {
    this.current = theme;
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(STORAGE_KEY, theme);
    // Allow CSS variables to settle before charts re-read computed colors.
    requestAnimationFrame(() => this.listeners.forEach((fn) => fn(theme)));
  }

  toggle() { this.set(this.current === "dark" ? "light" : "dark"); }

  /** Read a CSS custom property as a usable color string. */
  static color(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "#888";
  }
}
