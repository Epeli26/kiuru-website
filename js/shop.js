// ============================================================================
// Kiuru Home & Jewelry — shop logic
// Product card rendering (shared across home, shop and product pages), the
// quick-view modal, and the full kauppa.html listing/filter/sort experience.
// ============================================================================

import {
  formatPrice,
  icons,
  renderRating,
  METAL_LABELS,
  CATEGORY_LABELS,
  BADGE_LABELS,
  toast,
  trapFocus,
  getQueryParam,
  debounce,
} from "./utils.js";
import { products } from "../data/products.js";
import { addReservation } from "./reservations.js";
import { isWishlisted, toggleWishlist } from "./wishlist.js";

// ---------------------------------------------------------------- Product card
function badgesMarkup(product) {
  const list = [...product.badges];
  if (!product.inStock) list.push("loppuunmyyty");
  if (list.length === 0) return "";
  return `<div class="product-card__badges">${list
    .map((b) => `<span class="badge badge--${b}">${BADGE_LABELS[b] || (b === "loppuunmyyty" ? "Loppuunmyyty" : b)}</span>`)
    .join("")}</div>`;
}

function swatchesMarkup(product, selectedMetal) {
  if (product.metals.length <= 1) return "";
  return `<div class="product-card__swatches">${product.metals
    .map(
      (m) =>
        `<button type="button" class="product-card__swatch${m === selectedMetal ? " is-selected" : ""}" data-metal-swatch="${m}" aria-label="${METAL_LABELS[m]}"><span class="swatch-dot" data-metal="${m}" style="width:100%;height:100%;"></span></button>`
    )
    .join("")}</div>`;
}

function priceMarkup(product) {
  if (product.oldPrice) {
    return `<span class="product-card__price"><span class="product-card__price--old">${formatPrice(product.oldPrice)}</span><span class="product-card__price--sale">${formatPrice(product.price)}</span></span>`;
  }
  return `<span class="product-card__price">${formatPrice(product.price)}</span>`;
}

/** Renders a full product card. `product` must include at least one metal/image. */
export function renderProductCard(product) {
  const metal = product.metals[0];
  const images = product.images[metal];
  const wishlisted = isWishlisted(product.id);

  return `
    <article class="product-card" data-product-id="${product.id}" data-selected-metal="${metal}">
      <div class="product-card__media">
        <a href="tuote.html?id=${product.id}" aria-label="${product.name}">
          <img class="product-card__image--main" src="${images[0]}" alt="${product.name}, ${METAL_LABELS[metal]}" loading="lazy"/>
          <img class="product-card__image--alt" src="${images[1] || images[0]}" alt="" loading="lazy"/>
        </a>
        ${badgesMarkup(product)}
        <button type="button" class="product-card__wishlist${wishlisted ? " is-active" : ""}" data-action="toggle-wishlist" aria-label="Lisää suosikkeihin" aria-pressed="${wishlisted}">${icons.heart}</button>
        <button type="button" class="btn btn--primary btn--small product-card__quickview" data-action="quick-view">Pikakatselu</button>
      </div>
      <div class="product-card__body">
        <div class="product-card__name">${product.name}</div>
        ${renderRating(product.rating, product.reviewCount)}
        ${priceMarkup(product)}
        ${swatchesMarkup(product, metal)}
      </div>
    </article>`;
}

/** Wires up wishlist, swatch and quick-view interactions for all cards in a container. */
export function initProductCardEvents(container) {
  container.addEventListener("click", (e) => {
    const wishlistBtn = e.target.closest('[data-action="toggle-wishlist"]');
    if (wishlistBtn) {
      e.preventDefault();
      const card = wishlistBtn.closest(".product-card");
      const added = toggleWishlist(card.dataset.productId);
      wishlistBtn.classList.toggle("is-active", added);
      wishlistBtn.setAttribute("aria-pressed", String(added));
      toast(added ? "Lisätty suosikkeihin" : "Poistettu suosikeista");
      return;
    }

    const swatchBtn = e.target.closest("[data-metal-swatch]");
    if (swatchBtn) {
      e.preventDefault();
      const card = swatchBtn.closest(".product-card");
      const metal = swatchBtn.dataset.metalSwatch;
      const product = products.find((p) => p.id === card.dataset.productId);
      card.dataset.selectedMetal = metal;
      const images = product.images[metal];
      card.querySelector(".product-card__image--main").src = images[0];
      card.querySelector(".product-card__image--alt").src = images[1] || images[0];
      card.querySelectorAll("[data-metal-swatch]").forEach((s) => s.classList.toggle("is-selected", s === swatchBtn));
      return;
    }

    const quickViewBtn = e.target.closest('[data-action="quick-view"]');
    if (quickViewBtn) {
      e.preventDefault();
      const card = quickViewBtn.closest(".product-card");
      openQuickView(card.dataset.productId, card.dataset.selectedMetal);
    }
  });
}

// ---------------------------------------------------------------- Quick view modal
let quickViewEl = null;

function ensureQuickViewModal() {
  if (quickViewEl) return quickViewEl;
  const wrapper = document.createElement("div");
  wrapper.innerHTML = `
    <div class="modal" id="quick-view-modal" role="dialog" aria-modal="true" aria-labelledby="quick-view-title">
      <div class="modal__backdrop" data-close-quickview></div>
      <div class="modal__dialog modal__dialog--wide" id="quick-view-content"></div>
    </div>`;
  document.body.appendChild(wrapper.firstElementChild);
  quickViewEl = document.getElementById("quick-view-modal");
  quickViewEl.querySelector("[data-close-quickview]").addEventListener("click", closeQuickView);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && quickViewEl.classList.contains("is-open")) closeQuickView();
  });
  return quickViewEl;
}

function closeQuickView() {
  quickViewEl?.classList.remove("is-open");
  document.body.style.overflow = "";
}

function openQuickView(productId, initialMetal) {
  const product = products.find((p) => p.id === productId);
  if (!product) return;
  const modal = ensureQuickViewModal();
  let metal = initialMetal || product.metals[0];
  let variant = product.variants ? product.variants.options[0] : null;

  function renderContent() {
    const images = product.images[metal];
    modal.querySelector("#quick-view-content").innerHTML = `
      <button class="modal__close" data-close-quickview aria-label="Sulje">${icons.close}</button>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:32px;" class="qv-grid">
        <div class="product-card__media" style="aspect-ratio:1;">
          <img src="${images[0]}" alt="${product.name}" style="width:100%;height:100%;object-fit:cover;border-radius:6px;"/>
        </div>
        <div>
          <h2 id="quick-view-title" style="margin-bottom:8px;">${product.name}</h2>
          ${renderRating(product.rating, product.reviewCount)}
          <div style="margin:12px 0;font-size:1.3rem;font-weight:600;">${priceMarkup(product)}</div>
          <p style="color:var(--color-text-muted);margin-bottom:16px;">${product.shortDescription}</p>
          ${
            product.metals.length > 1
              ? `<div style="margin-bottom:16px;"><strong style="font-size:0.85rem;">Metalli: ${METAL_LABELS[metal]}</strong><div class="product-card__swatches" style="margin-top:8px;">${product.metals
                  .map(
                    (m) =>
                      `<button type="button" class="product-card__swatch${m === metal ? " is-selected" : ""}" data-qv-metal="${m}" aria-label="${METAL_LABELS[m]}"><span class="swatch-dot" data-metal="${m}" style="width:100%;height:100%;"></span></button>`
                  )
                  .join("")}</div></div>`
              : ""
          }
          ${
            product.variants
              ? `<div style="margin-bottom:16px;"><label for="qv-variant" style="font-size:0.85rem;font-weight:600;display:block;margin-bottom:8px;">${product.variants.type === "sormuskoko" ? "Sormuskoko" : product.variants.type === "rannekkeen-leveys" ? "Rannekkeen leveys" : "Koko"}</label>
                <select id="qv-variant">${product.variants.options.map((o) => `<option ${o === variant ? "selected" : ""}>${o}</option>`).join("")}</select></div>`
              : ""
          }
          <button class="btn btn--primary btn--block" data-action="qv-reserve" ${product.inStock ? "" : "disabled"}>${product.inStock ? "Varaa noudettavaksi" : "Loppuunmyyty"}</button>
          <a class="text-link" href="tuote.html?id=${product.id}" style="margin-top:16px;display:inline-flex;">Katso lisää tuotesivulla ${icons.arrowRight}</a>
        </div>
      </div>`;

    modal.querySelectorAll("[data-close-quickview]").forEach((el) => el.addEventListener("click", closeQuickView));
    modal.querySelectorAll("[data-qv-metal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        metal = btn.dataset.qvMetal;
        renderContent();
      });
    });
    modal.querySelector("#qv-variant")?.addEventListener("change", (e) => {
      variant = e.target.value;
    });
    modal.querySelector('[data-action="qv-reserve"]')?.addEventListener("click", () => {
      addReservation({ productId: product.id, metal, variant, quantity: 1 });
      toast("Lisätty varauksiin ✓");
      closeQuickView();
    });
  }

  renderContent();
  modal.classList.add("is-open");
  trapFocus(modal.querySelector(".modal__dialog"));
  document.body.style.overflow = "hidden";
}

// ---------------------------------------------------------------- Shop page (kauppa.html)
const PRICE_BANDS = {
  "alle-50": (p) => p.price < 50,
  "50-100": (p) => p.price >= 50 && p.price <= 100,
  "100-250": (p) => p.price >= 100 && p.price <= 250,
  "yli-250": (p) => p.price > 250,
};

const SORTERS = {
  suositellut: (a, b) => b.rating - a.rating,
  uusimmat: (a, b) => new Date(b.dateAdded) - new Date(a.dateAdded),
  "hinta-nouseva": (a, b) => a.price - b.price,
  "hinta-laskeva": (a, b) => b.price - a.price,
  arvostetuimmat: (a, b) => b.reviewCount - a.reviewCount,
};

function readFiltersFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return {
    kategoria: params.getAll("kategoria"),
    metalli: params.getAll("metalli"),
    kivi: params.getAll("kivi"),
    hinta: params.get("hinta"),
    tilaisuus: params.getAll("tilaisuus"),
    saatavuus: params.getAll("saatavuus"),
    personoitava: params.get("personoitava") === "true",
    ale: params.get("ale") === "true",
    haku: params.get("haku") || "",
    lajittelu: params.get("lajittelu") || "suositellut",
    sarakkeet: params.get("sarakkeet") || "3",
  };
}

function writeFiltersToUrl(filters) {
  const params = new URLSearchParams();
  filters.kategoria.forEach((v) => params.append("kategoria", v));
  filters.metalli.forEach((v) => params.append("metalli", v));
  filters.kivi.forEach((v) => params.append("kivi", v));
  if (filters.hinta) params.set("hinta", filters.hinta);
  filters.tilaisuus.forEach((v) => params.append("tilaisuus", v));
  filters.saatavuus.forEach((v) => params.append("saatavuus", v));
  if (filters.personoitava) params.set("personoitava", "true");
  if (filters.ale) params.set("ale", "true");
  if (filters.haku) params.set("haku", filters.haku);
  if (filters.lajittelu !== "suositellut") params.set("lajittelu", filters.lajittelu);
  if (filters.sarakkeet !== "3") params.set("sarakkeet", filters.sarakkeet);
  const query = params.toString();
  history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
}

function applyFilters(filters) {
  return products.filter((p) => {
    if (filters.kategoria.length && !filters.kategoria.includes(p.category)) return false;
    if (filters.metalli.length && !p.metals.some((m) => filters.metalli.includes(m))) return false;
    if (filters.kivi.length && !filters.kivi.includes(p.gemstone)) return false;
    if (filters.hinta && PRICE_BANDS[filters.hinta] && !PRICE_BANDS[filters.hinta](p)) return false;
    if (filters.tilaisuus.length && !p.occasions.some((o) => filters.tilaisuus.includes(o))) return false;
    if (filters.saatavuus.includes("varastossa") && !p.inStock) return false;
    if (filters.saatavuus.includes("noudettavissa") && !p.pickupAvailable) return false;
    if (filters.personoitava && !p.engravable) return false;
    if (filters.ale && !p.oldPrice) return false;
    if (filters.haku && !p.name.toLowerCase().includes(filters.haku.toLowerCase())) return false;
    return true;
  });
}

function countFor(predicate) {
  return products.filter(predicate).length;
}

function filterGroupMarkup(title, options, selectedList, paramName) {
  return `
    <div class="filter-group">
      <button type="button" class="filter-group__trigger" aria-expanded="true" data-filter-toggle>${title} ${icons.chevronDown}</button>
      <div class="filter-group__panel is-open">
        ${options
          .map(({ value, label, count }) => {
            const checked = selectedList.includes(value);
            return `
            <div class="filter-option">
              <label>
                <input type="checkbox" data-filter="${paramName}" value="${value}" ${checked ? "checked" : ""}/>
                ${label}
              </label>
              <span class="filter-option__count">(${count})</span>
            </div>`;
          })
          .join("")}
      </div>
    </div>`;
}

function renderFilters(container, filters) {
  const categoryOptions = Object.entries(CATEGORY_LABELS).map(([value, label]) => ({
    value,
    label,
    count: countFor((p) => p.category === value),
  }));
  const metalOptions = Object.entries(METAL_LABELS).map(([value, label]) => ({
    value,
    label,
    count: countFor((p) => p.metals.includes(value)),
  }));
  const gemstoneOptions = [
    ["timantti", "Timantti"],
    ["safiiri", "Safiiri"],
    ["smaragdi", "Smaragdi"],
    ["rubiini", "Rubiini"],
    ["ametisti", "Ametisti"],
    ["akvamariini", "Akvamariini"],
    ["topaasi", "Topaasi"],
    ["helmi", "Helmi"],
  ].map(([value, label]) => ({ value, label, count: countFor((p) => p.gemstone === value) }));
  const occasionOptions = [
    ["haat", "Häät"],
    ["ristiaiset", "Ristiäiset"],
    ["valmistujaiset", "Valmistujaiset"],
    ["vuosipaiva", "Vuosipäivä"],
    ["joulu", "Joulu"],
  ].map(([value, label]) => ({ value, label, count: countFor((p) => p.occasions.includes(value)) }));

  container.innerHTML = `
    <div class="filters">
      ${filterGroupMarkup("Kategoria", categoryOptions, filters.kategoria, "kategoria")}
      ${filterGroupMarkup("Metalli", metalOptions, filters.metalli, "metalli")}
      ${filterGroupMarkup("Korukivi", gemstoneOptions.filter((o) => o.count > 0), filters.kivi, "kivi")}
      <div class="filter-group">
        <button type="button" class="filter-group__trigger" aria-expanded="true" data-filter-toggle>Hinta ${icons.chevronDown}</button>
        <div class="filter-group__panel is-open">
          ${Object.keys(PRICE_BANDS)
            .map((band) => {
              const labels = { "alle-50": "Alle 50 €", "50-100": "50–100 €", "100-250": "100–250 €", "yli-250": "Yli 250 €" };
              const checked = filters.hinta === band;
              return `<div class="filter-option"><label><input type="radio" name="hinta" data-filter-hinta value="${band}" ${checked ? "checked" : ""}/> ${labels[band]}</label><span class="filter-option__count">(${countFor(PRICE_BANDS[band])})</span></div>`;
            })
            .join("")}
        </div>
      </div>
      ${filterGroupMarkup("Tilaisuus", occasionOptions, filters.tilaisuus, "tilaisuus")}
      <div class="filter-group">
        <button type="button" class="filter-group__trigger" aria-expanded="true" data-filter-toggle>Saatavuus ${icons.chevronDown}</button>
        <div class="filter-group__panel is-open">
          <div class="filter-option"><label><input type="checkbox" data-filter="saatavuus" value="varastossa" ${filters.saatavuus.includes("varastossa") ? "checked" : ""}/> Varastossa</label><span class="filter-option__count">(${countFor((p) => p.inStock)})</span></div>
          <div class="filter-option"><label><input type="checkbox" data-filter="saatavuus" value="noudettavissa" ${filters.saatavuus.includes("noudettavissa") ? "checked" : ""}/> Noudettavissa myymälästä</label><span class="filter-option__count">(${countFor((p) => p.pickupAvailable)})</span></div>
        </div>
      </div>
    </div>`;

  container.querySelectorAll("[data-filter-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const panel = btn.nextElementSibling;
      const open = panel.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(open));
    });
  });
}

function chipLabel(paramName, value) {
  const maps = {
    kategoria: CATEGORY_LABELS,
    metalli: METAL_LABELS,
    kivi: { timantti: "Timantti", safiiri: "Safiiri", smaragdi: "Smaragdi", rubiini: "Rubiini", ametisti: "Ametisti", akvamariini: "Akvamariini", topaasi: "Topaasi", helmi: "Helmi" },
    tilaisuus: { haat: "Häät", ristiaiset: "Ristiäiset", valmistujaiset: "Valmistujaiset", vuosipaiva: "Vuosipäivä", joulu: "Joulu" },
    saatavuus: { varastossa: "Varastossa", noudettavissa: "Noudettavissa myymälästä" },
  };
  return maps[paramName]?.[value] || value;
}

export function initShopPage() {
  const grid = document.getElementById("shop-grid");
  const filtersRoot = document.getElementById("shop-filters");
  const resultCountEl = document.getElementById("shop-result-count");
  const chipsEl = document.getElementById("shop-chips");
  const sortSelect = document.getElementById("shop-sort");
  const emptyState = document.getElementById("shop-empty");
  const loadMoreBtn = document.getElementById("shop-load-more");
  const loadMoreText = document.getElementById("shop-load-more-text");
  if (!grid) return;

  let filters = readFiltersFromUrl();
  let visibleCount = 12;

  function currentResults() {
    const filtered = applyFilters(filters);
    const sorter = SORTERS[filters.lajittelu] || SORTERS.suositellut;
    return filtered.slice().sort(sorter);
  }

  function render() {
    writeFiltersToUrl(filters);
    renderFilters(filtersRoot, filters);
    wireFilterInputs();

    const results = currentResults();
    resultCountEl.textContent = `${results.length} tuotetta`;
    sortSelect.value = filters.lajittelu;
    document.querySelectorAll("[data-columns-btn]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.columnsBtn === filters.sarakkeet);
    });
    grid.dataset.columns = filters.sarakkeet;

    renderChips(results);

    if (results.length === 0) {
      grid.innerHTML = "";
      emptyState.hidden = false;
      loadMoreBtn.parentElement.hidden = true;
      return;
    }
    emptyState.hidden = true;

    const shown = results.slice(0, visibleCount);
    let html = shown.map(renderProductCard).join("");
    grid.innerHTML = html;
    initProductCardEvents(grid);

    loadMoreBtn.parentElement.hidden = visibleCount >= results.length;
    loadMoreText.textContent = `Näytetään ${Math.min(visibleCount, results.length)} / ${results.length} tuotetta`;
  }

  function renderChips(results) {
    const chips = [];
    ["kategoria", "metalli", "kivi", "tilaisuus", "saatavuus"].forEach((key) => {
      filters[key].forEach((value) => chips.push({ key, value, label: chipLabel(key, value) }));
    });
    if (filters.hinta) chips.push({ key: "hinta", value: filters.hinta, label: chipLabel("hinta", filters.hinta) });
    if (filters.personoitava) chips.push({ key: "personoitava", value: true, label: "Personoitava" });
    if (filters.ale) chips.push({ key: "ale", value: true, label: "Ale" });

    if (chips.length === 0) {
      chipsEl.innerHTML = "";
      return;
    }
    chipsEl.innerHTML =
      chips.map((c) => `<span class="chip">${c.label}<button type="button" data-remove-chip="${c.key}" data-remove-value="${c.value}" aria-label="Poista suodatin ${c.label}">${icons.close}</button></span>`).join("") +
      `<button type="button" class="text-link" id="clear-all-filters">Tyhjennä kaikki</button>`;

    chipsEl.querySelectorAll("[data-remove-chip]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.removeChip;
        if (key === "hinta") filters.hinta = null;
        else if (key === "personoitava") filters.personoitava = false;
        else if (key === "ale") filters.ale = false;
        else filters[key] = filters[key].filter((v) => v !== btn.dataset.removeValue);
        visibleCount = 12;
        render();
      });
    });
    chipsEl.querySelector("#clear-all-filters")?.addEventListener("click", () => {
      filters = { ...readFiltersFromUrl(), kategoria: [], metalli: [], kivi: [], hinta: null, tilaisuus: [], saatavuus: [], personoitava: false, ale: false };
      visibleCount = 12;
      render();
    });
  }

  function wireFilterInputs() {
    filtersRoot.querySelectorAll("[data-filter]").forEach((input) => {
      input.addEventListener("change", () => {
        const key = input.dataset.filter;
        const value = input.value;
        if (input.checked) {
          if (!filters[key].includes(value)) filters[key].push(value);
        } else {
          filters[key] = filters[key].filter((v) => v !== value);
        }
        visibleCount = 12;
        render();
      });
    });
    filtersRoot.querySelectorAll("[data-filter-hinta]").forEach((input) => {
      input.addEventListener("change", () => {
        filters.hinta = input.value;
        visibleCount = 12;
        render();
      });
    });
    filtersRoot.querySelector("#filter-personoitava")?.addEventListener("change", (e) => {
      filters.personoitava = e.target.checked;
      visibleCount = 12;
      render();
    });
  }

  sortSelect.addEventListener("change", () => {
    filters.lajittelu = sortSelect.value;
    render();
  });

  document.querySelectorAll("[data-columns-btn]").forEach((btn) => {
    btn.addEventListener("click", () => {
      filters.sarakkeet = btn.dataset.columnsBtn;
      render();
    });
  });

  loadMoreBtn.addEventListener("click", () => {
    visibleCount += 12;
    render();
  });

  document.getElementById("shop-empty-clear")?.addEventListener("click", () => {
    filters = { ...readFiltersFromUrl(), kategoria: [], metalli: [], kivi: [], hinta: null, tilaisuus: [], saatavuus: [], personoitava: false, ale: false, haku: "" };
    render();
  });

  render();
}

// ---------------------------------------------------------------- Shared "related products" row
export function renderProductRow(container, productList) {
  container.innerHTML = productList.map(renderProductCard).join("");
  initProductCardEvents(container);
}

// ---------------------------------------------------------------- Homepage (index.html)
const OCCASION_TABS = [
  { key: "haat", label: "Häät" },
  { key: "ristiaiset", label: "Ristiäiset" },
  { key: "valmistujaiset", label: "Valmistujaiset" },
  { key: "vuosipaiva", label: "Vuosipäivä" },
  { key: "joulu", label: "Joulu" },
];

export function initHomePage() {
  // Suosituimmat-carousel: highest rated products.
  const featuredTrack = document.getElementById("featured-track");
  if (featuredTrack) {
    const featured = products.slice().sort((a, b) => b.rating - a.rating).slice(0, 10);
    renderProductRow(featuredTrack, featured);
  }

  wireCarouselArrows();
  initOccasionTabs();
  initViimeksiKatsotut();
}

function wireCarouselArrows() {
  document.querySelectorAll("[data-carousel]").forEach((carousel) => {
    const track = carousel.querySelector("[data-carousel-track]");
    const prevBtn = carousel.querySelector("[data-carousel-prev]");
    const nextBtn = carousel.querySelector("[data-carousel-next]");
    if (!track) return;
    const scrollAmount = () => track.clientWidth * 0.8;
    prevBtn?.addEventListener("click", () => track.scrollBy({ left: -scrollAmount(), behavior: "smooth" }));
    nextBtn?.addEventListener("click", () => track.scrollBy({ left: scrollAmount(), behavior: "smooth" }));
  });
}

function initOccasionTabs() {
  const tabsRoot = document.getElementById("occasion-tabs");
  const panelRoot = document.getElementById("occasion-panel");
  if (!tabsRoot || !panelRoot) return;

  function renderTab(key) {
    tabsRoot.querySelectorAll("[data-occasion-tab]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.occasionTab === key);
      btn.setAttribute("aria-selected", String(btn.dataset.occasionTab === key));
    });
    const matches = products.filter((p) => p.occasions.includes(key)).slice(0, 4);
    panelRoot.innerHTML = matches.map(renderProductCard).join("");
    initProductCardEvents(panelRoot);
  }

  tabsRoot.innerHTML = OCCASION_TABS.map(
    (tab, i) =>
      `<button type="button" class="btn ${i === 0 ? "btn--primary" : "btn--secondary"}" role="tab" aria-selected="${i === 0}" data-occasion-tab="${tab.key}">${tab.label}</button>`
  ).join("");

  tabsRoot.querySelectorAll("[data-occasion-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      tabsRoot.querySelectorAll("[data-occasion-tab]").forEach((b) => b.classList.remove("btn--primary"));
      tabsRoot.querySelectorAll("[data-occasion-tab]").forEach((b) => b.classList.add("btn--secondary"));
      btn.classList.remove("btn--secondary");
      btn.classList.add("btn--primary");
      renderTab(btn.dataset.occasionTab);
    });
  });

  renderTab(OCCASION_TABS[0].key);
}

async function initViimeksiKatsotut() {
  const container = document.getElementById("recently-viewed-track");
  if (!container) return;
  const { getRecentlyViewed } = await import("./utils.js");
  const ids = getRecentlyViewed();
  if (ids.length === 0) {
    container.closest("[data-recently-viewed-section]")?.setAttribute("hidden", "");
    return;
  }
  const items = ids.map((id) => products.find((p) => p.id === id)).filter(Boolean);
  renderProductRow(container, items);
}
