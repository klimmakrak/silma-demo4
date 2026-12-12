/** Progressive enhancement keeps all three descriptions readable without JS. */
export function mountSlider() {
  const root = document.querySelector(".principles");
  if (!(root instanceof HTMLElement)) return;
  const slides = Array.from(root.querySelectorAll(".principle"));
  if (slides.length < 2) return;
  const controls = document.createElement("div");
  controls.className = "slider-controls";
  controls.innerHTML =
    '<button type="button" data-prev aria-label="Предыдущая компетенция">←</button><button type="button" data-next aria-label="Следующая компетенция">→</button><output aria-live="polite"></output>';
  root.append(controls);
  root.classList.add("slider");
  root.setAttribute("aria-roledescription", "Карусель");
  let current = 0;
  /** @param {number} step */
  function move(step) {
    root?.classList.toggle("reverse", step < 0);
    current = (current + step + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.classList.toggle("active", i === current);
      slide.setAttribute("aria-hidden", String(i !== current));
    });
    root?.setAttribute("data-slide", String(current));
    const status = controls.querySelector("output");
    if (status)
      status.textContent =
        current +
        1 +
        " / " +
        slides.length +
        " · " +
        slides[current].querySelector("h3")?.textContent;
  }
  controls
    .querySelector("[data-next]")
    ?.addEventListener("click", () => move(1));
  controls
    .querySelector("[data-prev]")
    ?.addEventListener("click", () => move(-1));
  controls.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      move(e.key === "ArrowLeft" ? -1 : 1);
    }
  });
  let start = 0,
    startY = 0;
  root.addEventListener(
    "touchstart",
    (e) => {
      start = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    },
    { passive: true },
  );
  root.addEventListener(
    "touchend",
    (e) => {
      const dx = e.changedTouches[0].clientX - start;
      if (
        Math.abs(dx) > 60 &&
        Math.abs(dx) > Math.abs(e.changedTouches[0].clientY - startY)
      )
        move(dx < 0 ? 1 : -1);
    },
    { passive: true },
  );
  move(0);
}
