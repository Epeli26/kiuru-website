// ============================================================================
// Kiuru Home & Jewelry — main entry point
// Loaded by every page. Renders the shared layout (header, footer, cookie
// banner, login modal, back-to-top button), wires up site-wide behaviour,
// and lazily imports page-specific modules based on `<body data-page>`.
// ============================================================================

import { icons, trapFocus, readStorage, writeStorage, formatPrice, METAL_LABELS } from "./utils.js";
import { RESERVATION_EMAIL } from "./config.js";
import { renderHeader } from "./header.js";
import { renderPromoBar } from "./promo.js";
import { initBooking } from "./booking.js";

function renderSkipLinks() {
  const nav = document.createElement("div");
  nav.className = "skip-links";
  nav.innerHTML = `
    <a class="skip-link" href="#main-content">Siirry sisältöön</a>
    <a class="skip-link" href="#site-footer">Siirry alatunnisteeseen</a>
    <a class="skip-link" href="tietosuoja.html#saavutettavuus">Saavutettavuusseloste</a>
  `;
  document.body.prepend(nav);
  return nav;
}

function footerMarkup() {
  return `
  <footer class="site-footer" id="site-footer">
    <div class="footer-trust">
      <div class="container footer-trust__grid">
        <div class="footer-trust__item">${icons.shield}<h3>Laatu ennen kaikkea</h3><p>Valikoimamme korut tarkastetaan huolella ennen myymälään saapumista.</p></div>
        <div class="footer-trust__item">${icons.gem}<h3>Tarinamme</h3><p>Olemme myyneet koruja ja lahjoja suomalaisille perheille vuodesta toiseen.</p></div>
        <div class="footer-trust__item">${icons.storeFront}<h3>Varaa verkossa, nouda myymälästä</h3><p>Varaa tuotteet veloituksetta verkossa ja nouda sekä maksa ne Kiuruveden myymälässä.</p></div>
      </div>
    </div>


    <div class="container footer-links">
      <div class="footer-links__grid">
        <div class="footer-links__col">
          <h3>Asiakaspalvelu</h3>
          <ul>
            <li><a href="yhteystiedot.html">Yhteystiedot</a></li>
            <li><a href="ukk.html">UKK</a></li>
            <li><a href="varausehdot.html">Varaus &amp; nouto</a></li>          </ul>
        </div>
        <div class="footer-links__col">
          <h3>Kiuru</h3>
          <ul>
            <li><a href="meista.html">Meistä</a></li>
            <li><a href="myymala.html">Myymälä</a></li>
            <li><a href="yhteystiedot.html">Ura</a></li>
            <li><a href="meista.html#vastuullisuus">Vastuullisuus</a></li>
          </ul>
        </div>
        <div class="footer-links__col">
          <h3>Palvelut</h3>
          <ul>
            <li><a href="ostamme-kultaa.html">Ostamme kultaa</a></li>
            <li><a href="ukk.html#lahjakortit">Lahjakortit</a></li>
          </ul>
        </div>
        <div class="footer-links__col">
          <h3>Varaukset</h3>
          <ul>
            <li><a href="varaukset.html">Varaukseni</a></li>
            <li><a href="varausehdot.html">Noutoehdot</a></li>
            <li><a href="ukk.html#maksutavat">Maksutavat myymälässä</a></li>
          </ul>
          <div class="footer-social">
            <a href="#" aria-label="Instagram">${icons.instagram}</a>
            <a href="#" aria-label="Facebook">${icons.facebook}</a>
            <a href="#" aria-label="Pinterest">${icons.pinterest}</a>
            <a href="#" aria-label="TikTok">${icons.tiktok}</a>
          </div>
        </div>
      </div>
    </div>

    <div class="footer-legal">
      <div class="container footer-legal__inner">
        <div class="footer-legal__links">
          <a href="tietosuoja.html#saavutettavuus">Saavutettavuus</a>
          <a href="varausehdot.html">Varausehdot</a>
          <a href="tietosuoja.html">Tietosuoja</a>
          <button type="button" id="footer-cookie-settings" style="text-decoration:underline;">Evästeasetukset</button>
          <a href="index.html">Sivukartta</a>
          <span>© 2026 Kiuru Home &amp; Jewelry · Y-tunnus 3642130-9</span>
        </div>
      </div>
    </div>
  </footer>`;
}


// ---------------------------------------------------------------- Cookie banner
const COOKIE_KEY = "kiuru-cookie-consent";

function renderCookieBanner() {
  if (localStorage.getItem(COOKIE_KEY)) return;
  const el = document.createElement("div");
  el.className = "cookie-banner is-visible";
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-label", "Evästeasetukset");
  el.innerHTML = `
    <p>Sivusto tallentaa selaimeesi vain toiminnan kannalta välttämättömiä tietoja, kuten varauslistasi ja suosikkisi. Emme käytä seuranta- tai mainosevästeitä. <a href="tietosuoja.html">Lue lisää</a></p>
    <div class="cookie-banner__actions">
      <button type="button" class="btn btn--primary" data-cookie="all">Hyväksy kaikki</button>
      <button type="button" class="btn btn--secondary" data-cookie="necessary">Vain välttämättömät</button>
      <button type="button" class="text-link" data-cookie="settings">Asetukset</button>
    </div>`;
  document.body.appendChild(el);

  function accept(level) {
    localStorage.setItem(COOKIE_KEY, level);
    el.classList.remove("is-visible");
  }

  el.querySelector('[data-cookie="all"]').addEventListener("click", () => accept("all"));
  el.querySelector('[data-cookie="necessary"]').addEventListener("click", () => accept("necessary"));
  el.querySelector('[data-cookie="settings"]').addEventListener("click", () => accept("necessary"));

  document.getElementById("footer-cookie-settings")?.addEventListener("click", () => {
    localStorage.removeItem(COOKIE_KEY);
    el.classList.add("is-visible");
  });
}

// ---------------------------------------------------------------- Login modal
function renderLoginModal() {
  const el = document.createElement("div");
  el.className = "modal";
  el.id = "login-modal";
  el.innerHTML = `
    <div class="modal__backdrop" data-close-login></div>
    <div class="modal__dialog" role="dialog" aria-modal="true" aria-labelledby="login-title">
      <button class="modal__close" data-close-login aria-label="Sulje">${icons.close}</button>
      <h2 id="login-title" class="visually-hidden">Kirjaudu tai luo tili</h2>
      <div class="modal__tabs">
        <button type="button" class="modal__tab is-active" data-tab="login">Kirjaudu</button>
        <button type="button" class="modal__tab" data-tab="register">Luo tili</button>
      </div>
      <div class="modal__panel is-active" data-panel="login">
        <form id="login-form" novalidate>
          <div class="field">
            <label for="login-email">Sähköposti</label>
            <input type="email" id="login-email" required/>
          </div>
          <div class="field">
            <label for="login-password">Salasana</label>
            <div class="password-field">
              <input type="password" id="login-password" required/>
              <button type="button" data-toggle-password aria-label="Näytä salasana">${icons.eye}</button>
            </div>
          </div>
          <div class="field__row" style="justify-content:space-between;margin-bottom:16px;">
            <label class="checkbox-field"><input type="checkbox"/> Muista minut</label>
            <a class="text-link" href="#" style="font-size:0.8rem;">Unohtuiko salasana?</a>
          </div>
          <button type="submit" class="btn btn--primary btn--block">Kirjaudu</button>
        </form>
      </div>
      <div class="modal__panel" data-panel="register">
        <form id="register-form" novalidate>
          <div class="field"><label for="reg-name">Nimi</label><input type="text" id="reg-name" required/></div>
          <div class="field"><label for="reg-email">Sähköposti</label><input type="email" id="reg-email" required/></div>
          <div class="field"><label for="reg-password">Salasana</label><input type="password" id="reg-password" required/></div>
          <button type="submit" class="btn btn--primary btn--block">Luo tili</button>
        </form>
      </div>
    </div>`;
  document.body.appendChild(el);

  let releaseFocusTrap = null;
  function openModal() {
    el.classList.add("is-open");
    releaseFocusTrap = trapFocus(el);
    el.querySelector(".modal__close").focus();
    document.body.style.overflow = "hidden";
  }
  function closeModal() {
    el.classList.remove("is-open");
    if (releaseFocusTrap) releaseFocusTrap();
    document.body.style.overflow = "";
  }

  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-open-login]")) {
      e.preventDefault();
      openModal();
    }
  });
  el.querySelectorAll("[data-close-login]").forEach((btn) => btn.addEventListener("click", closeModal));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && el.classList.contains("is-open")) closeModal();
  });

  el.querySelectorAll(".modal__tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      el.querySelectorAll(".modal__tab").forEach((t) => t.classList.remove("is-active"));
      el.querySelectorAll(".modal__panel").forEach((p) => p.classList.remove("is-active"));
      tab.classList.add("is-active");
      el.querySelector(`[data-panel="${tab.dataset.tab}"]`).classList.add("is-active");
    });
  });

  el.querySelectorAll("[data-toggle-password]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const input = btn.previousElementSibling;
      const isPassword = input.type === "password";
      input.type = isPassword ? "text" : "password";
      btn.innerHTML = isPassword ? icons.eyeOff : icons.eye;
    });
  });

  async function demoSubmit(e) {
    e.preventDefault();
    const { toast } = await import("./utils.js");
    toast("Demo – kirjautuminen lisätään myöhemmin");
    closeModal();
  }
  el.querySelector("#login-form").addEventListener("submit", demoSubmit);
  el.querySelector("#register-form").addEventListener("submit", demoSubmit);
}

// ---------------------------------------------------------------- Reservation confirmation modal
/** Sends one reservation to the store's inbox through Web3Forms. Throws on failure. */
async function sendReservationEmail(contact, lines, subtotal, botcheck, note = "") {
  const productRows = lines.map((line) => {
    const details = [METAL_LABELS[line.metal] || line.metal];
    if (line.variant) details.push(line.variant);
    if (line.giftWrap) details.push("lahjapaketointi");
    return `- ${line.product.name} (${details.join(", ")}), ${line.quantity} kpl – ${formatPrice(line.lineTotal)}`;
  });
  const message = [
    `Asiakas: ${contact.name}`,
    `Sähköposti: ${contact.email}`,
    `Puhelin: ${contact.phone}`,
    "",
    ...(note ? ["Asiakkaan viesti:", note, ""] : []),
    "Varatut tuotteet:",
    ...productRows,
    "",
    `Arvioitu yhteensä: ${formatPrice(subtotal)} (maksetaan noudettaessa)`,
    "",
    "Asiakas on hyväksynyt: varaus ei sido ostamaan tuotetta.",
  ].join("\n");

  const response = await fetch(RESERVATION_EMAIL.endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      access_key: RESERVATION_EMAIL.accessKey,
      subject: `${RESERVATION_EMAIL.subjectPrefix}: ${contact.name}`,
      from_name: "Kiuru verkkosivut",
      replyto: contact.email,
      botcheck,
      name: contact.name,
      email: contact.email,
      phone: contact.phone,
      message,
    }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || result.success === false) {
    throw new Error(result.message || `HTTP ${response.status}`);
  }
}

function renderReservationConfirmationModal() {
  const el = document.createElement("div");
  el.className = "modal";
  el.id = "reservation-confirm-modal";
  el.innerHTML = `
    <div class="modal__backdrop" data-close-reservation-confirm></div>
    <div class="modal__dialog" role="dialog" aria-modal="true" aria-labelledby="reservation-confirm-title">
      <button class="modal__close" data-close-reservation-confirm aria-label="Sulje">${icons.close}</button>

      <div data-step="form">
        <h2 id="reservation-confirm-title" style="margin-bottom:8px;">Vahvista varaus</h2>
        <p style="color:var(--color-text-muted);margin-bottom:24px;">Anna yhteystietosi, niin ilmoitamme, kun tuotteet ovat noudettavissa Kiuruveden myymälästä. Maksu tapahtuu vasta noudon yhteydessä.</p>
        <form id="reservation-contact-form" novalidate>
          <div class="field">
            <label for="reservation-name">Nimi *</label>
            <input type="text" id="reservation-name" name="name" autocomplete="name" required/>
            <span class="field__error">Kirjoita etu- ja sukunimesi.</span>
          </div>
          <div class="field">
            <label for="reservation-email">Sähköposti *</label>
            <input type="email" id="reservation-email" name="email" autocomplete="email" required/>
            <span class="field__error">Tarkista sähköpostiosoite (esim. nimi@esimerkki.fi).</span>
          </div>
          <div class="field">
            <label for="reservation-phone">Puhelinnumero *</label>
            <input type="tel" id="reservation-phone" name="phone" autocomplete="tel" inputmode="tel" required/>
            <span class="field__error">Tarkista puhelinnumero (esim. 040 123 4567).</span>
          </div>
          <div class="field">
            <label for="reservation-note">Viesti (valinnainen)</label>
            <textarea id="reservation-note" name="note" rows="3" maxlength="1000" placeholder="Esim. toivottu noutoaika tai kysymys tuotteesta"></textarea>
          </div>
          <div class="field">
            <label class="checkbox-field"><input type="checkbox" id="reservation-terms" name="terms" required/> <span>Ymmärrän, että varaus ei sido minua ostamaan tuotetta. Voin perua varauksen milloin tahansa veloituksetta. (<a href="varausehdot.html" target="_blank">Varausehdot</a>) *</span></label>
            <span class="field__error">Hyväksy tämä ennen varauksen lähettämistä.</span>
          </div>
          <input type="checkbox" name="botcheck" tabindex="-1" autocomplete="off" aria-hidden="true" style="display:none;"/>
          <p data-send-error hidden role="alert" style="color:var(--color-sale);font-size:var(--fs-small);margin-bottom:12px;">Varauksen lähetys epäonnistui. Tarkista verkkoyhteys ja yritä uudelleen, tai soita myymälään.</p>
          <button type="submit" class="btn btn--primary btn--block" style="margin-top:8px;">Lähetä varaus</button>
        </form>
      </div>

      <div data-step="done" hidden style="text-align:center;">
        ${icons.checkCircle}
        <h2 style="margin:16px 0 8px;">Kiitos varauksestasi!</h2>
        <p style="color:var(--color-text-muted);">Ilmoitamme osoitteeseen <strong data-done-email></strong>, kun tuotteet ovat noudettavissa Kiuruveden myymälästä. Maksu tapahtuu noudon yhteydessä.<span data-demo-note> Demo – varausten lähetys lisätään myöhemmin tuotantoversioon.</span></p>
        <button type="button" class="btn btn--primary" style="margin-top:24px;" data-close-reservation-confirm>Sulje</button>
      </div>
    </div>`;
  document.body.appendChild(el);

  const CONTACT_KEY = "kiuru-reservation-contact";
  const LAST_KEY = "kiuru-last-reservation";
  const form = el.querySelector("#reservation-contact-form");
  const formStep = el.querySelector('[data-step="form"]');
  const doneStep = el.querySelector('[data-step="done"]');
  const fields = {
    name: form.elements.name,
    email: form.elements.email,
    phone: form.elements.phone,
    terms: form.elements.terms,
  };
  const CONTACT_FIELDS = ["name", "email", "phone"];
  const validators = {
    name: (el) => el.value.trim().length >= 2,
    email: (el) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el.value.trim()),
    phone: (el) => /^\+?[\d\s()-]+$/.test(el.value.trim()) && el.value.replace(/\D/g, "").length >= 7,
    terms: (el) => el.checked,
  };

  function validateField(key) {
    const ok = validators[key](fields[key]);
    fields[key].closest(".field").classList.toggle("field--error", !ok);
    fields[key].setAttribute("aria-invalid", String(!ok));
    return ok;
  }
  Object.keys(fields).forEach((key) => {
    // Re-check a field as soon as the visitor fixes it.
    fields[key].addEventListener(key === "terms" ? "change" : "input", () => {
      if (fields[key].closest(".field").classList.contains("field--error")) validateField(key);
    });
  });

  async function open() {
    const { getReservations } = await import("./reservations.js");
    if (getReservations().length === 0) return;
    const saved = readStorage(CONTACT_KEY, null);
    if (saved) CONTACT_FIELDS.forEach((key) => (fields[key].value = saved[key] || ""));
    fields.terms.checked = false;
    form.elements.note.value = "";
    Object.keys(fields).forEach((key) => fields[key].closest(".field").classList.remove("field--error"));
    form.querySelector("[data-send-error]").hidden = true;
    formStep.hidden = false;
    doneStep.hidden = true;
    el.classList.add("is-open");
    trapFocus(el);
    fields.name.focus();
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const results = Object.keys(fields).map(validateField);
    if (results.includes(false)) {
      fields[Object.keys(fields)[results.indexOf(false)]].focus();
      return;
    }
    const contact = {
      name: fields.name.value.trim(),
      email: fields.email.value.trim(),
      phone: fields.phone.value.trim(),
    };
    const { getReservations, getEnrichedReservations, getSubtotal, clearReservations } = await import("./reservations.js");
    const submitBtn = form.querySelector('button[type="submit"]');
    const errorEl = form.querySelector("[data-send-error]");
    const emailEnabled = Boolean(RESERVATION_EMAIL.accessKey);
    errorEl.hidden = true;

    if (emailEnabled) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Lähetetään…";
      try {
        await sendReservationEmail(contact, getEnrichedReservations(), getSubtotal(), form.elements.botcheck.checked, form.elements.note.value.trim());
      } catch (err) {
        console.error("Reservation email failed:", err);
        errorEl.hidden = false;
        return;
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Lähetä varaus";
      }
    }

    writeStorage(LAST_KEY, { contact, lines: getReservations(), date: new Date().toISOString() });
    writeStorage(CONTACT_KEY, contact);
    clearReservations();
    el.querySelector("[data-done-email]").textContent = contact.email;
    el.querySelector("[data-demo-note]").hidden = emailEnabled;
    formStep.hidden = true;
    doneStep.hidden = false;
    doneStep.querySelector("button").focus();
  });

  function close() {
    el.classList.remove("is-open");
  }
  window.addEventListener("reservation:confirm", open);
  el.querySelectorAll("[data-close-reservation-confirm]").forEach((btn) => btn.addEventListener("click", close));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && el.classList.contains("is-open")) close();
  });
}

// ---------------------------------------------------------------- Back to top
function renderBackToTop() {
  const btn = document.createElement("button");
  btn.className = "back-to-top";
  btn.setAttribute("aria-label", "Takaisin ylös");
  btn.innerHTML = icons.arrowUp;
  document.body.appendChild(btn);

  btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  window.addEventListener(
    "scroll",
    () => btn.classList.toggle("is-visible", window.scrollY > 600),
    { passive: true }
  );
}

// ---------------------------------------------------------------- Scroll reveal
function initScrollReveal() {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const targets = document.querySelectorAll("[data-reveal]");
  if (prefersReduced || targets.length === 0) {
    targets.forEach((el) => el.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  targets.forEach((el) => observer.observe(el));
}

// ---------------------------------------------------------------- Bootstrap
async function bootstrapPage() {
  const page = document.body.dataset.page;
  if (page === "shop") {
    const mod = await import("./shop.js");
    mod.initShopPage();
  } else if (page === "product") {
    const mod = await import("./product.js");
    mod.initProductPage();
  } else if (page === "reservations") {
    const mod = await import("./reservations.js");
    mod.initReservationsPage?.();
  } else if (page === "wishlist") {
    const mod = await import("./wishlist.js");
    mod.initWishlistPage?.();
  } else if (page === "home") {
    const mod = await import("./shop.js");
    mod.initHomePage?.();
  }
}

function init() {
  const skipLinksEl = renderSkipLinks();

  const promoRoot = document.createElement("div");
  skipLinksEl.after(promoRoot);
  renderPromoBar(promoRoot);

  const headerRoot = document.createElement("div");
  promoRoot.after(headerRoot);
  renderHeader(headerRoot);

  const footerPlaceholder = document.getElementById("footer-placeholder");
  if (footerPlaceholder) {
    footerPlaceholder.outerHTML = footerMarkup();
  } else {
    document.body.insertAdjacentHTML("beforeend", footerMarkup());
  }

  renderCookieBanner();
  renderLoginModal();
  renderReservationConfirmationModal();
  renderBackToTop();
  initBooking();
  initScrollReveal();
  bootstrapPage();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
