import Lenis from "lenis";
import { mountScenes } from "./scenes.mjs";
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const html = document.documentElement;
const siteBase = new URL("../", import.meta.url);

/** @param {AbortSignal} signal */
function entrance(signal) {
  const intro = document.querySelector(".intro"),
    count = document.querySelector(".intro-count"),
    bars = document.querySelector(".intro-bars");
  const nav = performance.getEntriesByType("navigation")[0];
  const direct =
    nav instanceof PerformanceNavigationTiming &&
    nav.type !== "back_forward" &&
    !document.referrer.startsWith(location.origin + "/");
  if (!intro || !bars || !count || !direct || location.hash || scrollY > 0)
    return;
  html.classList.add("loading");
  const start = performance.now();
  let frame = 0;
  function finish() {
    window.removeEventListener("keydown", finish);
    signal.removeEventListener("abort", finish);
    cancelAnimationFrame(frame);
    html.classList.remove("loading", "shrink");
    window.dispatchEvent(new Event("introend"));
    if (!signal.aborted) html.classList.add("entering");
  }
  signal.addEventListener("abort", finish, { once: true });
  window.addEventListener("keydown", finish, { once: true, signal });
  /** @param {number} now */
  function tick(now) {
    const elapsed = now - start;
    const progress = Math.min(1, elapsed / 2150);
    const percent = Math.floor(100 * (1 - Math.pow(1 - progress, 2)));
    if (count) count.textContent = String(percent);
    html.style.setProperty("--loaded", percent + "%");
    if (progress === 1) html.classList.add("shrink");
    if (elapsed >= 3150) {
      finish();
      return;
    }
    frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);
}

/** @param {AbortSignal} signal */
function scrollEngine(signal) {
  const engine = new Lenis({
    lerp: 0.1,
    autoRaf: true,
    smoothWheel: true,
    syncTouch: false,
    allowNestedScroll: true,
  });
  if (html.classList.contains("loading")) {
    engine.stop();
    window.addEventListener("introend", () => engine.start(), {
      once: true,
      signal,
    });
  }
  document.addEventListener(
    "click",
    (event) => {
      if (
        event.defaultPrevented ||
        event.button ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      const link =
        event.target instanceof Element ? event.target.closest("a") : null;
      if (
        !link ||
        link.origin !== location.origin ||
        link.target ||
        link.hasAttribute("download")
      )
        return;
      if (link.pathname !== location.pathname) {
        const routes = ["", "offer/", "work/"].map(
          (route) => new URL(route, siteBase).pathname,
        );
        if (!routes.includes(link.pathname)) return;
        event.preventDefault();
        if (html.classList.contains("leaving")) return;
        html.classList.remove("arriving");
        html.classList.add("leaving");
        const timer = window.setTimeout(() => location.assign(link.href), 400);
        const fallback = window.setTimeout(
          () => html.classList.remove("leaving"),
          5000,
        );
        signal.addEventListener(
          "abort",
          () => {
            clearTimeout(timer);
            clearTimeout(fallback);
            html.classList.remove("leaving");
          },
          { once: true },
        );
        return;
      }
      if (!link.hash) return;
      const target = document.getElementById(link.hash.slice(1));
      if (!target) return;
      event.preventDefault();
      if (location.hash !== link.hash) history.pushState(null, "", link.hash);
      engine.scrollTo(target.id === "top" ? 0 : target, {
        duration: 1,
        lerp: 0,
        offset: target.id === "top" ? 0 : -60,
        onComplete: () => {
          if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
          target.focus({ preventScroll: true });
        },
      });
    },
    { signal },
  );
  signal.addEventListener(
    "abort",
    () => {
      engine.destroy();
    },
    { once: true },
  );
}

export function mountMotion() {
  let controller = new AbortController();
  function setup(first = false) {
    controller.abort();
    controller = new AbortController();
    const { signal } = controller;
    html.classList.remove("loading", "shrink", "entering", "arriving");
    if (reduced.matches) {
      mountScenes(signal, false);
      return;
    }
    if (first) entrance(signal);
    if (first && document.referrer.startsWith(location.origin + "/"))
      html.classList.add("arriving");
    scrollEngine(signal);
    mountScenes(signal, true);
  }
  setup(true);
  reduced.addEventListener("change", () => setup());
  window.addEventListener("pagehide", () => controller.abort());
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) setup();
  });
}
