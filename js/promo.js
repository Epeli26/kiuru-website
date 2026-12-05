// ============================================================================
// Kiuru Home & Jewelry — promo bar & promo box
// Rotates short marketing messages in the thin top bar and renders the
// expandable promo box with offer cards (see brief §4.2).
// ============================================================================

import { icons, toast, trapFocus } from "./utils.js";
import { promotions } from "../data/promotions.js";

const MESSAGES = [
  "Varaa verkossa, nouda ja maksa myymälässä",
  "Joulun tarjoukset – katso kaikki",
];

const ROTATE_INTERVAL = 4500;

function promoCardMarkup(promo) {
  const codeMarkup = promo.code
    ? `<button type="button" class="promo-card__code" data-copy-code="${promo.code}">${promo.code}</button>`
    : `<span class="promo-card__code" style="border-style:solid;">${promo.codeNote}</span>`;

  return `
    <div class="promo-card">
      <div class="promo-card__image"><img src="${promo.image}" alt="${promo.imageAlt}" loading="lazy"/></div>
      <div class="promo-card__body">
        <h3 class="promo-card__title">${promo.title}</h3>
        <div class="promo-card__meta">${promo.validity}</div>
        ${codeMarkup}
        <div class="promo-card__footer">
          <button type="button" class="text-link" data-open-terms="${promo.id}">Katso ehdot</button>
        </div>
      </div>
    </div>`;
}

function termsModalMarkup() {
  return `
    <div class="modal" id="promo-terms-modal">
      <div class="modal__backdrop" data-close-terms></div>
      <div class="modal__dialog" role="dialog" aria-modal="true" aria-labelledby="promo-terms-title">
        <button class="modal__close" data-close-terms aria-label="Sulje">${icons.close}</button>
        <h2 id="promo-terms-title" style="margin-bottom:12px;">Tarjouksen ehdot</h2>
        <p id="promo-terms-text"></p>
      </div>
    </div>`;
}

export function renderPromoBar(root) {
  root.innerHTML = `
    <div class="promo-bar">
      <div class="promo-bar__inner">
        <div class="promo-bar__messages" id="promo-messages">
          ${MESSAGES.map((m, i) => `<span class="promo-bar__message${i === 0 ? " is-active" : ""}">${m}</span>`).join("")}
        </div>
        <button type="button" class="promo-bar__toggle" id="promo-toggle" aria-expanded="false" aria-controls="promo-box">
          Näytä tarjoukset ${icons.chevronDown}
        </button>
      </div>
      <div class="promo-box" id="promo-box">
        <div class="promo-box__inner">
          <div class="promo-box__close">
            <button type="button" class="btn btn--secondary btn--small" id="promo-hide">Piilota</button>
          </div>
          <div class="promo-box__grid">${promotions.map(promoCardMarkup).join("")}</div>
        </div>
      </div>
    </div>
    ${termsModalMarkup()}
  `;

  rotateMessages(root);
  initPromoBox(root);
  initPromoCards(root);
}

function rotateMessages(root) {
  const messages = root.querySelectorAll(".promo-bar__message");
  if (messages.length <= 1) return;
  let index = 0;
  setInterval(() => {
    messages[index].classList.remove("is-active");
    index = (index + 1) % messages.length;
    messages[index].classList.add("is-active");
  }, ROTATE_INTERVAL);
}

function initPromoBox(root) {
  const toggle = root.querySelector("#promo-toggle");
  const box = root.querySelector("#promo-box");
  const hideBtn = root.querySelector("#promo-hide");

  function open() {
    box.classList.add("is-open");
    toggle.setAttribute("aria-expanded", "true");
  }
  function close() {
    box.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  }

  toggle.addEventListener("click", () => {
    box.classList.contains("is-open") ? close() : open();
  });
  hideBtn.addEventListener("click", close);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && box.classList.contains("is-open")) close();
  });
}

function initPromoCards(root) {
  root.querySelectorAll("[data-copy-code]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const code = btn.dataset.copyCode;
      navigator.clipboard?.writeText(code).catch(() => {});
      toast("Koodi kopioitu");
    });
  });

  const modal = root.querySelector("#promo-terms-modal");
  const textEl = root.querySelector("#promo-terms-text");
  let releaseFocusTrap = null;

  root.querySelectorAll("[data-open-terms]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const promo = promotions.find((p) => p.id === btn.dataset.openTerms);
      textEl.textContent = promo?.terms || "";
      modal.classList.add("is-open");
      releaseFocusTrap = trapFocus(modal);
      modal.querySelector(".modal__close").focus();
    });
  });

  function closeModal() {
    modal.classList.remove("is-open");
    if (releaseFocusTrap) releaseFocusTrap();
  }

  modal.querySelectorAll("[data-close-terms]").forEach((el) => el.addEventListener("click", closeModal));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("is-open")) closeModal();
  });
}
