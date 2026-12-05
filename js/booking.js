// ============================================================================
// Kiuru Home & Jewelry — appointment booking modal
// A three-step demo booking flow (topic → store/date/time → contact details)
// ending in a confirmation screen. No backend — this is a UI-only demo.
// ============================================================================

import { icons, trapFocus } from "./utils.js";
import { stores } from "../data/stores.js";

const TOPICS = ["Kihlasormus", "Lahjaneuvonta", "Korjaus"];
const TIME_SLOTS = ["10:00", "11:30", "13:00", "14:30", "16:00", "17:30"];

let modalEl = null;
let state = { step: 1, topic: null, location: stores[0].id, date: null, time: null };

function resetState() {
  state = { step: 1, topic: null, location: stores[0].id, date: null, time: null };
}

function buildCalendarDays() {
  const today = new Date();
  const days = [];
  for (let i = 0; i < 14; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    days.push(d);
  }
  return days;
}

function modalMarkup() {
  return `
    <div class="modal" id="booking-modal" role="dialog" aria-modal="true" aria-labelledby="booking-title">
      <div class="modal__backdrop" data-close-booking></div>
      <div class="modal__dialog" id="booking-dialog">
        <button class="modal__close" data-close-booking aria-label="Sulje">${icons.close}</button>
        <h2 id="booking-title" style="margin-bottom:16px;">Varaa aika</h2>
        <div class="booking-progress">
          <div class="booking-progress__step is-active" data-step="1"></div>
          <div class="booking-progress__step" data-step="2"></div>
          <div class="booking-progress__step" data-step="3"></div>
        </div>
        <div id="booking-content"></div>
      </div>
    </div>`;
}

function stepTopicMarkup() {
  return `
    <h3 style="margin-bottom:16px;">Mistä on kyse?</h3>
    <div class="booking-topics">
      ${TOPICS.map(
        (topic) =>
          `<button type="button" class="booking-topic${state.topic === topic ? " is-selected" : ""}" data-topic="${topic}">${topic}</button>`
      ).join("")}
    </div>
    <div class="booking-nav">
      <span></span>
      <button type="button" class="btn btn--primary" id="booking-next-1" ${state.topic ? "" : "disabled"}>Jatka</button>
    </div>`;
}

function stepLocationMarkup() {
  const days = buildCalendarDays();
  return `
    <h3 style="margin-bottom:16px;">Myymälä tai videotapaaminen</h3>
    <div class="field">
      <label for="booking-location">Paikka</label>
      <select id="booking-location">
        ${stores.map((s) => `<option value="${s.id}" ${state.location === s.id ? "selected" : ""}>${s.name}</option>`).join("")}
        <option value="video" ${state.location === "video" ? "selected" : ""}>Videotapaaminen</option>
      </select>
    </div>
    <h4 style="margin:20px 0 8px;">Valitse päivä</h4>
    <div class="calendar-grid">
      ${days
        .map((d) => {
          const iso = d.toISOString().slice(0, 10);
          const selected = state.date === iso ? "is-selected" : "";
          return `<button type="button" class="${selected}" data-date="${iso}">${d.getDate()}</button>`;
        })
        .join("")}
    </div>
    <h4 style="margin:20px 0 8px;">Vapaat ajat</h4>
    <div class="time-pills">
      ${TIME_SLOTS.map(
        (t) => `<button type="button" class="time-pill${state.time === t ? " is-selected" : ""}" data-time="${t}">${t}</button>`
      ).join("")}
    </div>
    <div class="booking-nav">
      <button type="button" class="btn btn--secondary" id="booking-back-2">Takaisin</button>
      <button type="button" class="btn btn--primary" id="booking-next-2" ${state.date && state.time ? "" : "disabled"}>Jatka</button>
    </div>`;
}

function stepContactMarkup() {
  return `
    <h3 style="margin-bottom:16px;">Yhteystietosi</h3>
    <form id="booking-contact-form" novalidate>
      <div class="field">
        <label for="booking-name">Nimi</label>
        <input type="text" id="booking-name" name="name" required/>
      </div>
      <div class="field">
        <label for="booking-email">Sähköposti</label>
        <input type="email" id="booking-email" name="email" required/>
      </div>
      <div class="field">
        <label for="booking-phone">Puhelin</label>
        <input type="tel" id="booking-phone" name="phone"/>
      </div>
      <div class="field">
        <label for="booking-message">Viesti (valinnainen)</label>
        <textarea id="booking-message" name="message" rows="3"></textarea>
      </div>
      <div class="booking-nav">
        <button type="button" class="btn btn--secondary" id="booking-back-3">Takaisin</button>
        <button type="submit" class="btn btn--primary">Vahvista varaus</button>
      </div>
    </form>`;
}

function stepConfirmationMarkup() {
  return `
    <div class="booking-confirmation">
      ${icons.checkCircle}
      <h3 style="margin:16px 0 8px;">Kiitos! Vahvistus lähetetään sähköpostiisi.</h3>
      <p style="color:var(--color-text-muted);">Demo – ajanvaraus lisätään myöhemmin tuotantoversioon.</p>
      <button type="button" class="btn btn--secondary" style="margin-top:24px;" data-close-booking>Sulje</button>
    </div>`;
}

function renderStep() {
  const content = modalEl.querySelector("#booking-content");
  modalEl.querySelectorAll(".booking-progress__step").forEach((el) => {
    el.classList.toggle("is-active", Number(el.dataset.step) <= state.step);
  });

  if (state.step === 1) content.innerHTML = stepTopicMarkup();
  else if (state.step === 2) content.innerHTML = stepLocationMarkup();
  else if (state.step === 3) content.innerHTML = stepContactMarkup();
  else content.innerHTML = stepConfirmationMarkup();

  wireStepEvents();
}

function wireStepEvents() {
  const content = modalEl.querySelector("#booking-content");

  if (state.step === 1) {
    content.querySelectorAll("[data-topic]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.topic = btn.dataset.topic;
        renderStep();
      });
    });
    content.querySelector("#booking-next-1")?.addEventListener("click", () => {
      state.step = 2;
      renderStep();
    });
  }

  if (state.step === 2) {
    content.querySelector("#booking-location")?.addEventListener("change", (e) => {
      state.location = e.target.value;
    });
    content.querySelectorAll("[data-date]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.date = btn.dataset.date;
        renderStep();
      });
    });
    content.querySelectorAll("[data-time]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.time = btn.dataset.time;
        renderStep();
      });
    });
    content.querySelector("#booking-back-2")?.addEventListener("click", () => {
      state.step = 1;
      renderStep();
    });
    content.querySelector("#booking-next-2")?.addEventListener("click", () => {
      state.step = 3;
      renderStep();
    });
  }

  if (state.step === 3) {
    content.querySelector("#booking-back-3")?.addEventListener("click", () => {
      state.step = 2;
      renderStep();
    });
    content.querySelector("#booking-contact-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      state.step = 4;
      renderStep();
    });
  }
}

function openBookingModal() {
  if (!modalEl) {
    const wrapper = document.createElement("div");
    wrapper.innerHTML = modalMarkup();
    document.body.appendChild(wrapper.firstElementChild);
    modalEl = document.getElementById("booking-modal");
    modalEl.querySelectorAll("[data-close-booking]").forEach((el) =>
      el.addEventListener("click", closeBookingModal)
    );
  }
  resetState();
  renderStep();
  modalEl.classList.add("is-open");
  trapFocus(modalEl.querySelector("#booking-dialog"));
  modalEl.querySelector(".modal__close").focus();
  document.body.style.overflow = "hidden";
}

function closeBookingModal() {
  modalEl?.classList.remove("is-open");
  document.body.style.overflow = "";
}

/** Wires up every `[data-open-booking]` trigger on the page (event-delegated). */
export function initBooking() {
  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-open-booking]");
    if (trigger) {
      e.preventDefault();
      openBookingModal();
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modalEl?.classList.contains("is-open")) closeBookingModal();
  });
}
