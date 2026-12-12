import { mountPortfolio } from "./portfolio.mjs";
import { mountMotion } from "./motion.mjs";
import { mountSlider } from "./slider.mjs";
const menu = document.querySelector("button.menu-toggle");
const nav = document.querySelector("#navigation");
const partnerToggle = document.querySelector(".partner-toggle");
const partnerBand = partnerToggle?.closest(".partner-band");
if (partnerToggle instanceof HTMLButtonElement && partnerBand instanceof HTMLElement) {
  partnerBand.classList.add("ready");
  partnerToggle.hidden = false;
  partnerToggle.addEventListener("click", () => {
    const paused = partnerBand.classList.toggle("paused");
    partnerToggle.setAttribute("aria-pressed", String(paused));
    const icon = partnerToggle.querySelector("span");
    if (icon) icon.textContent = paused ? "▶" : "Ⅱ";
  });
}
menu?.addEventListener("click", () => {
  const open = menu.getAttribute("aria-expanded") === "true";
  menu.setAttribute("aria-expanded", String(!open));
  menu.setAttribute("aria-label", open ? "Открыть меню" : "Закрыть меню");
  nav?.classList.toggle("open", !open);
});
nav?.addEventListener("click", (event) => {
  if (event.target instanceof Element && event.target.closest("a")) {
    menu?.setAttribute("aria-expanded", "false");
    menu?.setAttribute("aria-label", "Открыть меню");
    nav.classList.remove("open");
  }
});
document.addEventListener("keydown", (event) => {
  if (
    event.key === "Escape" &&
    menu?.getAttribute("aria-expanded") === "true"
  ) {
    if (!(menu instanceof HTMLButtonElement)) return;
    menu.click();
    menu.focus();
  }
});
const form = document.querySelector("#contact-form");
form?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!(form instanceof HTMLFormElement) || !form.reportValidity()) return;
  const note = form.querySelector(".form-note");
  if (note) note.textContent = "Демонстрационная форма. Данные не отправляются.";

});

mountPortfolio();
mountSlider();
mountMotion();
