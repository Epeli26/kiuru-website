// ============================================================================
// Kiuru Home & Jewelry — site header
// Builds the sticky header (store picker, logo, search, account/wishlist/
// reservation icons, main navigation with mega menus) and the mobile
// navigation panel, then wires up their interactive behaviour.
// ============================================================================

import { icons, debounce, trapFocus } from "./utils.js";
import { stores, getTodayName } from "../data/stores.js";
import { products } from "../data/products.js";
import { getReservationCount, renderReservationDrawer } from "./reservations.js";
import { getWishlistCount } from "./wishlist.js";
import { initMegaMenu } from "./megamenu.js";

const STORE_KEY = "kiuru-selected-store";

function getSelectedStoreId() {
  return localStorage.getItem(STORE_KEY) || stores[0].id;
}

function setSelectedStoreId(id) {
  localStorage.setItem(STORE_KEY, id);
}

function metalSwatches(metals) {
  return `<ul class="mega-menu__col__swatches" style="display:flex;flex-direction:column;gap:12px;">${metals
    .map(
      (m) =>
        `<li><a href="kauppa.html?metalli=${m.key}"><span class="swatch-dot" data-metal="${m.key}"></span>${m.label}</a></li>`
    )
    .join("")}</ul>`;
}

/**
 * Renders a mega-menu promo tile. Looks up the given product id for its
 * image; if the catalog doesn't contain it (e.g. before real products are
 * added), falls back to a plain styled tile so the menu never breaks.
 */
function megaMenuPromoMarkup(productId, metal, alt, label) {
  const product = products.find((p) => p.id === productId);
  const image = product?.images?.[metal]?.[0];
  if (image) {
    return `
      <div class="mega-menu__promo">
        <img src="${image}" alt="${alt}" loading="lazy"/>
        <span>${label}</span>
      </div>`;
  }
  return `
      <div class="mega-menu__promo" style="background:var(--color-night);display:flex;align-items:flex-end;">
        <span>${label}</span>
      </div>`;
}

function megaMenuMarkup() {
  return `
  <li class="main-nav__item">
    <a href="kauppa.html?kategoria=joulu" class="main-nav__link">Joulu</a>
  </li>
  <li class="main-nav__item" data-menu="haat">
    <button class="main-nav__link" aria-expanded="false" aria-haspopup="true">Kihla &amp; häät ${icons.chevronDown}</button>
    <div class="mega-menu" role="menu">
      <div class="mega-menu__col">
        <h3>Sormusmallit</h3>
        <div class="ring-icon-grid">
          <a href="kauppa.html?kategoria=sormukset&amp;malli=solitaire"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="12" cy="16" r="5"/><path d="M12 11L9 3h6z"/></svg><span>Solitaire</span></a>
          <a href="kauppa.html?kategoria=sormukset&amp;malli=halo"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="12" cy="16" r="5"/><circle cx="12" cy="7" r="3.4"/></svg><span>Halo</span></a>
          <a href="kauppa.html?kategoria=sormukset&amp;malli=kolmen-kiven"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="12" cy="16" r="5"/><path d="M8 5l4 3 4-3"/></svg><span>Kolmen kiven</span></a>
          <a href="kauppa.html?kategoria=sormukset&amp;malli=sileae-vihkisormus"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="12" cy="13" r="7"/></svg><span>Sileä vihkisormus</span></a>
          <a href="kauppa.html?kategoria=sormukset&amp;malli=timanttirivi"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="12" cy="16" r="5"/><path d="M7 5h10"/></svg><span>Timanttirivi</span></a>
        </div>
      </div>
      <div class="mega-menu__col">
        <h3>Kenelle</h3>
        <ul>
          <li><a href="kauppa.html?kategoria=sormukset&amp;osasto=hanelle">Hänelle</a></li>
          <li><a href="kauppa.html?kategoria=sormukset&amp;osasto=hanelle2">Hänelle</a></li>
        </ul>
        <a class="text-link" href="korut.html#haat">Näytä kaikki <span class="text-link__arrow">${icons.arrowRight}</span></a>
      </div>
      ${megaMenuPromoMarkup("lumi-vihkisormus", "valkokulta", "Vihkisormuksia esillä", "Kihlasormukset")}
    </div>
  </li>
  <li class="main-nav__item" data-menu="korut">
    <button class="main-nav__link" aria-expanded="false" aria-haspopup="true">Korut ${icons.chevronDown}</button>
    <div class="mega-menu" role="menu">
      <div class="mega-menu__col">
        <h3>Tyypin mukaan</h3>
        <ul>
          <li><a href="kauppa.html?kategoria=sormukset">Sormukset</a></li>
          <li><a href="kauppa.html?kategoria=korvakorut">Korvakorut</a></li>
          <li><a href="kauppa.html?kategoria=kaulakorut">Kaulakorut</a></li>
          <li><a href="kauppa.html?kategoria=rannekorut">Rannekorut</a></li>
          <li><a href="kauppa.html?kategoria=miesten-korut">Miesten korut</a></li>
        </ul>
      </div>
      <div class="mega-menu__col">
        <h3>Metallin mukaan</h3>
        ${metalSwatches([
          { key: "keltakulta", label: "Keltakulta" },
          { key: "valkokulta", label: "Valkokulta" },
          { key: "ruusukulta", label: "Ruusukulta" },
          { key: "hopea-925", label: "Hopea 925" },
          { key: "kullattu-hopea", label: "Kullattu hopea" },
          { key: "teras", label: "Ruostumaton teräs" },
        ])}
      </div>
      <div class="mega-menu__col">
        <h3>Hinnan mukaan</h3>
        <ul>
          <li><a href="kauppa.html?hinta=alle-50">Alle 50 €</a></li>
          <li><a href="kauppa.html?hinta=50-100">50–100 €</a></li>
          <li><a href="kauppa.html?hinta=100-250">100–250 €</a></li>
          <li><a href="kauppa.html?hinta=yli-250">Yli 250 €</a></li>
        </ul>
      </div>
      ${megaMenuPromoMarkup("revontuli-korvakorut", "hopea-925", "Uutuuskoruja esillä", "Uutuudet →")}
    </div>
  </li>
  <li class="main-nav__item"><a href="kauppa.html?kategoria=kellot" class="main-nav__link">Kellot</a></li>
  <li class="main-nav__item" data-menu="hopea">
    <button class="main-nav__link" aria-expanded="false" aria-haspopup="true">Hopea ${icons.chevronDown}</button>
    <div class="mega-menu" role="menu">
      <div class="mega-menu__col">
        <h3>Hopeiset tuotteet</h3>
        <ul>
          <li><a href="kauppa.html?kategoria=hopea&amp;tyyppi=ristiaislusikat">Ristiäislusikat</a></li>
          <li><a href="kauppa.html?kategoria=hopea&amp;tyyppi=muistolusikat">Muistolusikat</a></li>
          <li><a href="kauppa.html?kategoria=hopea&amp;tyyppi=tarjoiluvalineet">Tarjoiluvälineet</a></li>
        </ul>
      </div>
      ${megaMenuPromoMarkup("kiuru-ristiaislusikka", "hopea-925", "Hopeinen ristiäislusikka", "Katso valikoima")}
    </div>
  </li>
  <li class="main-nav__item"><a href="kauppa.html?kategoria=koti-ja-lahjat" class="main-nav__link">Koti &amp; lahjat</a></li>
  <li class="main-nav__item"><a href="kauppa.html?ale=true" class="main-nav__link main-nav__link--sale">Tarjoukset</a></li>
  <li class="main-nav__item"><a href="korukoulu.html" class="main-nav__link">Korukoulu</a></li>
  <li class="main-nav__item"><a href="ostamme-kultaa.html" class="main-nav__link">Ostamme kultaa</a></li>
  `;
}

function mobileNavMarkup() {
  const sections = [
    { title: "Joulu", href: "kauppa.html?kategoria=joulu" },
    {
      title: "Kihla & häät",
      links: [
        ["Solitaire", "kauppa.html?malli=solitaire"],
        ["Halo", "kauppa.html?malli=halo"],
        ["Kolmen kiven", "kauppa.html?malli=kolmen-kiven"],
        ["Sileä vihkisormus", "kauppa.html?malli=sileae-vihkisormus"],
      ],
    },
    {
      title: "Korut",
      links: [
        ["Sormukset", "kauppa.html?kategoria=sormukset"],
        ["Korvakorut", "kauppa.html?kategoria=korvakorut"],
        ["Kaulakorut", "kauppa.html?kategoria=kaulakorut"],
        ["Rannekorut", "kauppa.html?kategoria=rannekorut"],
      ],
    },
    { title: "Kellot", href: "kauppa.html?kategoria=kellot" },
    {
      title: "Hopea",
      links: [
        ["Ristiäislusikat", "kauppa.html?tyyppi=ristiaislusikat"],
        ["Muistolusikat", "kauppa.html?tyyppi=muistolusikat"],
      ],
    },
    { title: "Koti & lahjat", href: "kauppa.html?kategoria=koti-ja-lahjat" },
    { title: "Tarjoukset", href: "kauppa.html?ale=true" },
    { title: "Korukoulu", href: "korukoulu.html" },
    { title: "Ostamme kultaa", href: "ostamme-kultaa.html" },
  ];

  const items = sections
    .map((section, i) => {
      if (section.href) {
        return `<div class="mobile-accordion-item"><a href="${section.href}" class="mobile-accordion-item__trigger" style="text-decoration:none;">${section.title}</a></div>`;
      }
      return `
      <div class="mobile-accordion-item">
        <button class="mobile-accordion-item__trigger" aria-expanded="false" aria-controls="mnav-panel-${i}">${section.title} ${icons.chevronDown}</button>
        <div class="mobile-accordion-item__panel" id="mnav-panel-${i}">
          ${section.links.map(([label, href]) => `<a href="${href}">${label}</a>`).join("")}
        </div>
      </div>`;
    })
    .join("");

  return `
  <div class="mobile-nav" id="mobile-nav">
    <div class="mobile-nav__header">
      <span class="site-logo__word">KIURU</span>
      <button class="icon-btn" id="mobile-nav-close" aria-label="Sulje valikko">${icons.close}</button>
    </div>
    <div class="mobile-nav__body">${items}</div>
    <div class="mobile-nav__footer">
      <a class="text-link" href="suosikit.html">${icons.heart} Suosikit</a>
      <a class="text-link" href="#" data-open-login>${icons.user} Oma tili</a>
      <a class="text-link" href="#" data-open-booking>${icons.calendar} Varaa aika</a>
      <a class="text-link" href="myymala.html">${icons.pin} Myymälät</a>
    </div>
  </div>`;
}

function storePickerPanelMarkup(store) {
  const today = getTodayName();
  return `
    <div class="store-picker__panel" id="store-picker-panel">
      <h3>${store.name}</h3>
      <p>${store.address}</p>
      <p>${store.phone}</p>
      <p><strong>Avoinna tänään ${store.hours[today]}</strong></p>
      <div class="store-picker__actions">
        <a class="text-link" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(store.mapQuery)}">Reittiohjeet ${icons.arrowRight}</a>
        <a class="text-link" href="myymala.html">Vaihda myymälä ${icons.arrowRight}</a>
      </div>
      <div style="margin-top:16px;">
        <button class="btn btn--secondary btn--small" data-open-booking>Varaa aika</button>
      </div>
    </div>`;
}

export function renderHeader(root) {
  const selectedStore = stores.find((s) => s.id === getSelectedStoreId()) || stores[0];

  root.innerHTML = `
    <header class="site-header" id="site-header">
      <div class="site-header__top">
        <div class="store-picker">
          <button class="store-picker__trigger" id="store-picker-trigger" aria-expanded="false" aria-controls="store-picker-panel">
            ${icons.pin}<span>Myymälämme: ${selectedStore.name}</span>${icons.chevronDown}
          </button>
          ${storePickerPanelMarkup(selectedStore)}
        </div>

        <a href="index.html" class="site-logo" aria-label="Kiuru Home &amp; Jewelry – etusivulle">
          <span class="site-logo__mark">${icons.kiuruMark}<span class="site-logo__word">KIURU</span></span>
          <span class="site-logo__tagline">Home &amp; Jewelry</span>
        </a>

        <div class="header-actions">
          <div class="header-search">
            ${icons.search}
            <input type="search" id="header-search-input" placeholder="Hae koruja, kelloja, lahjoja…" aria-label="Hae tuotteita" autocomplete="off"/>
            <div class="search-suggest" id="search-suggest"></div>
          </div>
          <a class="icon-btn" href="#" data-open-login aria-label="Oma tili">${icons.user}</a>
          <a class="icon-btn" href="suosikit.html" aria-label="Suosikit">
            ${icons.heart}<span class="icon-btn__count" id="wishlist-count" hidden>0</span>
          </a>
          <button class="icon-btn" id="reservation-trigger" aria-label="Avaa varaukset" aria-haspopup="dialog">
            ${icons.bag}<span class="icon-btn__count" id="reservation-count" hidden>0</span>
          </button>
          <button class="icon-btn nav-toggle" id="mobile-nav-trigger" aria-label="Avaa valikko" aria-expanded="false">${icons.menu}</button>
        </div>
      </div>
      <nav class="main-nav" aria-label="Päävalikko">
        <ul class="main-nav__list">${megaMenuMarkup()}</ul>
      </nav>
    </header>
    ${mobileNavMarkup()}
    <div class="overlay" id="mobile-nav-overlay"></div>
    <div class="overlay" id="reservation-overlay"></div>
    <aside class="drawer" id="mini-reservations" role="dialog" aria-label="Varaukset" aria-hidden="true">
      <div class="drawer__header">
        <h2 style="font-size:1.3rem;">Varaukset</h2>
        <button class="icon-btn" id="mini-reservations-close" aria-label="Sulje varaukset">${icons.close}</button>
      </div>
      <div class="drawer__body" id="mini-reservations-body"></div>
      <div class="drawer__footer" id="mini-reservations-footer"></div>
    </aside>
  `;

  initStorePicker(root, selectedStore);
  initSearch(root);
  initMobileNav(root);
  initReservationDrawer(root);
  initMegaMenu(root);
  initScrollShrink(root);
  updateHeaderCounts();

  window.addEventListener("reservation:change", updateHeaderCounts);
  window.addEventListener("wishlist:change", updateHeaderCounts);
}

function updateHeaderCounts() {
  const reservationCountEl = document.getElementById("reservation-count");
  const wishlistCountEl = document.getElementById("wishlist-count");
  const reservationCount = getReservationCount();
  const wishlistCount = getWishlistCount();
  if (reservationCountEl) {
    reservationCountEl.textContent = String(reservationCount);
    reservationCountEl.hidden = reservationCount === 0;
  }
  if (wishlistCountEl) {
    wishlistCountEl.textContent = String(wishlistCount);
    wishlistCountEl.hidden = wishlistCount === 0;
  }
  renderReservationDrawer(
    document.getElementById("mini-reservations-body"),
    document.getElementById("mini-reservations-footer")
  );
}

function initStorePicker(root, selectedStore) {
  const trigger = root.querySelector("#store-picker-trigger");
  const panel = root.querySelector("#store-picker-panel");
  function close() {
    panel.classList.remove("is-open");
    trigger.setAttribute("aria-expanded", "false");
  }
  trigger.addEventListener("click", () => {
    const willOpen = !panel.classList.contains("is-open");
    panel.classList.toggle("is-open", willOpen);
    trigger.setAttribute("aria-expanded", String(willOpen));
  });
  document.addEventListener("click", (e) => {
    if (!root.querySelector(".store-picker").contains(e.target)) close();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
  });
}

function initSearch(root) {
  const input = root.querySelector("#header-search-input");
  const suggestBox = root.querySelector("#search-suggest");
  if (!input) return;

  const runSearch = debounce((query) => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) {
      suggestBox.classList.remove("is-open");
      suggestBox.innerHTML = "";
      return;
    }
    const matches = products.filter((p) => p.name.toLowerCase().includes(q)).slice(0, 6);
    if (matches.length === 0) {
      suggestBox.innerHTML = `<p class="search-suggest__empty">Hakuehtoja vastaavia tuotteita ei löytynyt.</p>`;
    } else {
      suggestBox.innerHTML =
        matches
          .map((p) => {
            const metal = p.metals[0];
            return `<a class="search-suggest__item" href="tuote.html?id=${p.id}">
              <img src="${p.images[metal][0]}" alt="" loading="lazy"/>
              <span><span class="search-suggest__name">${p.name}</span><br/><span class="search-suggest__cat">${p.category}</span></span>
            </a>`;
          })
          .join("") +
        `<a class="text-link" style="padding:8px;" href="kauppa.html?haku=${encodeURIComponent(query)}">Näytä kaikki tulokset ${icons.arrowRight}</a>`;
    }
    suggestBox.classList.add("is-open");
  }, 250);

  input.addEventListener("input", (e) => runSearch(e.target.value));
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      window.location.href = `kauppa.html?haku=${encodeURIComponent(input.value)}`;
    }
    if (e.key === "Escape") suggestBox.classList.remove("is-open");
  });
  document.addEventListener("click", (e) => {
    if (!root.querySelector(".header-search")?.contains(e.target)) {
      suggestBox.classList.remove("is-open");
    }
  });
}

function initMobileNav(root) {
  const trigger = root.querySelector("#mobile-nav-trigger");
  const panel = document.getElementById("mobile-nav");
  const closeBtn = document.getElementById("mobile-nav-close");
  const overlay = document.getElementById("mobile-nav-overlay");

  function open() {
    panel.classList.add("is-open");
    overlay.classList.add("is-visible");
    trigger.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
  }
  function close() {
    panel.classList.remove("is-open");
    overlay.classList.remove("is-visible");
    trigger.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }
  trigger.addEventListener("click", open);
  closeBtn.addEventListener("click", close);
  overlay.addEventListener("click", close);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
  });

  panel.querySelectorAll(".mobile-accordion-item__trigger[aria-controls]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const expanded = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!expanded));
      document.getElementById(btn.getAttribute("aria-controls")).classList.toggle("is-open", !expanded);
    });
  });
}

function initReservationDrawer(root) {
  const trigger = root.querySelector("#reservation-trigger");
  const drawer = document.getElementById("mini-reservations");
  const overlay = document.getElementById("reservation-overlay");
  const closeBtn = document.getElementById("mini-reservations-close");
  let releaseFocusTrap = null;

  function open() {
    drawer.classList.add("is-open");
    overlay.classList.add("is-visible");
    drawer.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    releaseFocusTrap = trapFocus(drawer);
    closeBtn.focus();
  }
  function close() {
    drawer.classList.remove("is-open");
    overlay.classList.remove("is-visible");
    drawer.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (releaseFocusTrap) releaseFocusTrap();
    trigger.focus();
  }
  trigger.addEventListener("click", open);
  closeBtn.addEventListener("click", close);
  overlay.addEventListener("click", close);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && drawer.classList.contains("is-open")) close();
  });

  window.openMiniReservations = open;
}

function initScrollShrink(root) {
  const header = root.querySelector("#site-header");
  function onScroll() {
    header.classList.toggle("is-scrolled", window.scrollY > 40);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}
