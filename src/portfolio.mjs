export function mountPortfolio() {
  const feature = document.querySelector(".feature");
  const controls = feature?.querySelector(".feature-controls");
  const cards = Array.from(document.querySelectorAll("#featured article"));
  if (feature && controls instanceof HTMLElement && cards.length > 1) {
    const buttons = controls.querySelectorAll("button");
    const status = controls.querySelector("output");
    let active = 0;
    const select = (step = 0) => {
      active = (active + step + cards.length) % cards.length;
      feature.classList.toggle("backward", step < 0);
      cards.forEach((card, i) => {
        if (!(card instanceof HTMLElement)) return;
        card.inert = i !== active;
        card.classList.toggle("current", i === active);
      });
      if (status)
        status.textContent =
          String(active + 1).padStart(2, "0") +
          " / " +
          String(cards.length).padStart(2, "0");
    };
    select();
    feature.classList.add("enhanced");
    controls.hidden = false;
    buttons[0].addEventListener("click", () => select(-1));
    buttons[1].addEventListener("click", () => select(1));
    controls.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        select(e.key === "ArrowLeft" ? -1 : 1);
      }
    });
    let x = 0,
      y = 0;
    feature.addEventListener(
      "touchstart",
      (event) => {
        if (!(event instanceof TouchEvent)) return;
        x = event.touches[0].clientX;
        y = event.touches[0].clientY;
      },
      { passive: true },
    );
    feature.addEventListener(
      "touchend",
      (event) => {
        if (!(event instanceof TouchEvent)) return;
        const dx = event.changedTouches[0].clientX - x;
        if (
          Math.abs(dx) > 60 &&
          Math.abs(dx) > Math.abs(event.changedTouches[0].clientY - y)
        )
          select(dx < 0 ? 1 : -1);
      },
      { passive: true },
    );
  }
  const links = document.querySelectorAll("a.zoom");
  if (links.length && typeof HTMLDialogElement !== "undefined") {
    const dialog = document.createElement("dialog");
    dialog.className = "photo-view";
    dialog.setAttribute("aria-label", "Фотография проекта");
    const close = document.createElement("button");
    close.textContent = "×";
    close.setAttribute("aria-label", "Закрыть фотографию");
    const image = new Image(),
      caption = document.createElement("div");
    dialog.append(close, image, caption);
    document.body.append(dialog);
    close.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) dialog.close();
    });
    links.forEach((link) =>
      link.addEventListener("click", (event) => {
        if (
          !(event instanceof MouseEvent) ||
          event.metaKey ||
          event.ctrlKey ||
          event.altKey ||
          event.shiftKey ||
          !(link instanceof HTMLAnchorElement)
        )
          return;
        const card = link.closest("article"),
          credit = card?.querySelector(".credit");
        if (!credit) return;
        event.preventDefault();
        image.src = link.href;
        image.alt = link.querySelector("img")?.alt ?? "";
        caption.replaceChildren(
          (card?.querySelector(".photo-type")?.textContent ?? "") + " · ",
          credit.cloneNode(true),
        );
        dialog.showModal();
      }),
    );
  }
  const message = document.querySelector("#contact-form textarea");
  if (message instanceof HTMLTextAreaElement) {
    let last = "";
    document.querySelectorAll("a[data-request]").forEach((link) =>
      link.addEventListener("click", (event) => {
        if (
          !(link instanceof HTMLAnchorElement) ||
          !(event instanceof MouseEvent) ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        )
          return;
        if (message.value.trim() && message.value !== last) return;
        last = "Прошу направить " + link.dataset.request + ".";
        message.value = last;
      }),
    );
  }
}
