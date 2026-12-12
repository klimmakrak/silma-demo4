/** @param {number} n */
const clamp = (n) => Math.max(0, Math.min(1, n));
/** @param {AbortSignal} signal @param {boolean} animate */
export function mountScenes(signal, animate) {
  const header = document.querySelector(".header");
  const scenes = Array.from(
    document.querySelectorAll(
      ".feature,.deck,.principles,.collab,.service-intro,.document-list,.manufacturer-list,.catalog .project-card",
    ),
  ).filter((e) => e instanceof HTMLElement);
  let y = scrollY,
    turn = y,
    direction = 0,
    frame = 0;
  /** @type {Map<HTMLElement,number>} */
  const cache = new Map();
  function draw() {
    frame = 0;
    const now = Math.max(0, scrollY),
      delta = now - y;
    if (delta && Math.sign(delta) !== direction) {
      direction = Math.sign(delta);
      turn = y;
    }
    y = now;
    const compact = now > 80;
    header?.classList.toggle("scrolled", compact);
    if (!compact || !animate || (direction < 0 && turn - y > 5))
      header?.classList.remove("away");
    else if (direction > 0 && y - turn > 12 && !header?.querySelector(".open"))
      header?.classList.add("away");
    if (!animate) return;
  }
  function update() {
    draw();
    if (!animate) return;
    const vh = innerHeight;
    const measured = scenes.map((el) => {
      const { top, height } = el.getBoundingClientRect();
      const column = el.matches(".document-list") && innerWidth < 768;
      const rows = column
        ? Array.from(el.children, (child) => {
            // offsetTop is independent of the scrub transform.
            if (!(child instanceof HTMLElement)) return 1;
            return clamp(
              (vh - top - child.offsetTop) /
                Math.min(child.offsetHeight, vh * 0.55),
            );
          })
        : null;
      const cards = el.matches(".document-list,.manufacturer-list");
      const progress = cards
        ? clamp((vh - top) / Math.min(height, vh * 0.9))
        : clamp((vh - top) / (vh + height));
      return { el, progress, rows };
    });
    for (const { el, progress, rows } of measured) {
      if (!rows && cache.get(el) === progress) continue;
      cache.set(el, progress);
      el.style.setProperty("--progress", String(progress));
      if (el.matches(".document-list,.manufacturer-list")) {
        const docs = el.classList.contains("document-list");
        Array.from(el.children).forEach((item, i) => {
          if (!(item instanceof HTMLElement)) return;
          const p =
            rows?.[i] ??
            clamp(
              progress * 1.45 -
                (0.45 * i) / Math.max(1, el.children.length - 1),
            );
          item.style.setProperty("--arrival", String(p));
          item.style.transform = docs
            ? "translateY(" + (1 - p) ** 2 * (rows ? 36 : 220) + "%)"
            : "translateY(" +
              (250 + 30 * (i % 6)) * (1 - p) ** 3 +
              "px) scale(" +
              (0.4 + 0.6 * p) +
              ")";
        });
      }
    }
  }
  function queue() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  window.addEventListener("scroll", queue, { passive: true, signal });
  window.addEventListener("resize", queue, { signal });
  const resize = new ResizeObserver(queue);
  resize.observe(document.body);
  update();
  const reveals = new IntersectionObserver((entries) => {
    for (const entry of entries)
      if (entry.isIntersecting) {
        entry.target.classList.add("shown");
        reveals.unobserve(entry.target);
      }
  });
  if (animate)
    document
      .querySelectorAll(
        ".service-item,.scope,.section-main h2,.collab h2,.project-heading h2,.manufacturers h2,.contact h2,.projects .project-grid,.projects .detail,.catalog-hero h1",
      )
      .forEach((el) => {
        if (el.getBoundingClientRect().top < innerHeight && scrollY > 0) return;
        el.classList.add("reveal-ready");
        reveals.observe(el);
      });
  signal.addEventListener(
    "abort",
    () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      reveals.disconnect();
      document
        .querySelectorAll(".reveal-ready")
        .forEach((el) => el.classList.remove("reveal-ready", "shown"));
      scenes.forEach((el) => {
        el.style.removeProperty("--progress");
        if (el.matches(".document-list,.manufacturer-list"))
          for (const item of el.children)
            if (item instanceof HTMLElement) {
              item.style.removeProperty("transform");
              item.style.removeProperty("--arrival");
            }
      });
    },
    { once: true },
  );
}
