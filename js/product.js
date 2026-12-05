// ============================================================================
// Kiuru Home & Jewelry — product detail page (tuote.html)
// Renders the gallery, variant pickers, delivery choice,
// accordions, JSON-LD structured data and the related-product rows.
// ============================================================================

import {
  formatPrice,
  icons,
  renderRating,
  METAL_LABELS,
  CATEGORY_LABELS,
  getQueryParam,
  toast,
  trapFocus,
  addRecentlyViewed,
  getRecentlyViewed,
} from "./utils.js";
import { products, getProductById } from "../data/products.js";
import { addReservation } from "./reservations.js";
import { isWishlisted, toggleWishlist } from "./wishlist.js";
import { renderProductRow } from "./shop.js";


function breadcrumbMarkup(product) {
  return `
    <ul class="breadcrumb">
      <li><a href="index.html">Etusivu</a></li>
      <li><a href="korut.html">Korut</a></li>
      <li><a href="kauppa.html?kategoria=${product.category}">${CATEGORY_LABELS[product.category] || product.category}</a></li>
      <li aria-current="page">${product.name}</li>
    </ul>`;
}

function galleryMarkup(images, name) {
  return `
    <div class="product-gallery">
      <div class="product-gallery__thumbs" id="gallery-thumbs">
        ${images
          .map(
            (src, i) =>
              `<button type="button" class="product-gallery__thumb${i === 0 ? " is-selected" : ""}" data-gallery-index="${i}">
                 <img src="${src}" alt="" loading="lazy"/>
               </button>`
          )
          .join("")}
      </div>
      <div class="product-gallery__main" id="gallery-main">
        <button type="button" id="gallery-zoom-trigger" aria-label="Avaa suurennettu kuva">
          <img src="${images[0]}" alt="${name}" id="gallery-main-image"/>
        </button>
      </div>
    </div>`;
}

function variantPillsMarkup(product) {
  if (!product.variants) return "";
  const label = product.variants.type === "sormuskoko" ? "Sormuskoko" : product.variants.type === "ketjun-pituus" ? "Ketjun pituus" : product.variants.type === "rannekkeen-leveys" ? "Rannekkeen leveys" : "Koko";
  return `
    <div class="field" id="variant-field">
      <label>${label}</label>
      <div class="time-pills" id="variant-pills">
        ${product.variants.options
          .map((opt, i) => `<button type="button" class="time-pill${i === 0 ? " is-selected" : ""}" data-variant="${opt}">${opt}</button>`)
          .join("")}
      </div>
      ${product.variants.type === "sormuskoko" ? `<button type="button" class="text-link" style="margin-top:8px;" id="open-ring-size-guide">Sormuskokotaulukko ${icons.arrowRight}</button>` : ""}
    </div>`;
}

function metalSwatchesMarkup(product) {
  if (product.metals.length <= 1) return "";
  return `
    <div class="field">
      <label>Metalli: <span id="selected-metal-label">${METAL_LABELS[product.metals[0]]}</span></label>
      <div class="product-card__swatches" id="pdp-metal-swatches" style="gap:8px;">
        ${product.metals
          .map(
            (m, i) =>
              `<button type="button" class="product-card__swatch${i === 0 ? " is-selected" : ""}" style="width:28px;height:28px;" data-pdp-metal="${m}" aria-label="${METAL_LABELS[m]}"><span class="swatch-dot" data-metal="${m}" style="width:100%;height:100%;"></span></button>`
          )
          .join("")}
      </div>
    </div>`;
}

function pickupInfoMarkup(product, store) {
  return `
    <div class="field">
      <label>Nouto myymälästä</label>
      <div class="checkbox-field" style="border:1px solid var(--color-line);border-radius:6px;padding:12px;display:flex;align-items:center;gap:10px;">
        ${icons.storeFront}
        <span>${store} – ${product.pickupAvailable ? "noudettavissa 1–3 arkipäivän kuluessa varauksesta" : "tuote tilataan myymälään varauksen yhteydessä"}</span>
      </div>
    </div>`;
}

function accordionMarkup(product) {
  const specsRows = Object.entries(product.specs)
    .map(([k, v]) => `<tr><th style="text-align:left;padding:6px 12px 6px 0;color:var(--color-text-muted);font-weight:500;">${k}</th><td style="padding:6px 0;">${v}</td></tr>`)
    .join("");

  const items = [
    { title: "Tuotetiedot", content: `<table style="width:100%;border-collapse:collapse;">${specsRows}</table>` },
    { title: "Materiaali & hoito", content: `<p>${product.care}</p>` },
    {
      title: "Nouto & peruutus",
      content: `<p>Varaus pidetään sinulle myymälässä 7 vuorokautta. Voit peruuttaa varauksen milloin tahansa veloituksetta ennen noutoa. Maksu tapahtuu vasta noudon yhteydessä myymälässä.</p>`,
    },
  ];

  return items
    .map(
      (item, i) => `
    <div class="accordion-item">
      <button type="button" class="accordion-item__trigger" aria-expanded="${i === 0}" aria-controls="pdp-acc-${i}">${item.title} ${icons.chevronDown}</button>
      <div class="accordion-item__panel${i === 0 ? " is-open" : ""}" id="pdp-acc-${i}">${item.content}</div>
    </div>`
    )
    .join("");
}

function ringSizeModalMarkup() {
  const rows = [
    ["15", "47 mm", "15,0 mm"],
    ["16", "50 mm", "16,0 mm"],
    ["17", "53 mm", "17,0 mm"],
    ["18", "56 mm", "18,0 mm"],
    ["19", "59 mm", "19,0 mm"],
    ["20", "62 mm", "20,0 mm"],
    ["21", "65 mm", "21,0 mm"],
  ];
  return `
    <div class="modal" id="ring-size-modal">
      <div class="modal__backdrop" data-close-ringsize></div>
      <div class="modal__dialog" role="dialog" aria-modal="true" aria-labelledby="ring-size-title">
        <button class="modal__close" data-close-ringsize aria-label="Sulje">${icons.close}</button>
        <h2 id="ring-size-title" style="margin-bottom:16px;">Sormuskokotaulukko</h2>
        <table style="width:100%;border-collapse:collapse;">
          <thead><tr><th style="text-align:left;border-bottom:1px solid var(--color-line);padding:8px;">Koko</th><th style="text-align:left;border-bottom:1px solid var(--color-line);padding:8px;">Ympärysmitta</th><th style="text-align:left;border-bottom:1px solid var(--color-line);padding:8px;">Halkaisija</th></tr></thead>
          <tbody>${rows.map(([s, c, d]) => `<tr><td style="padding:8px;border-bottom:1px solid var(--color-line);">${s}</td><td style="padding:8px;border-bottom:1px solid var(--color-line);">${c}</td><td style="padding:8px;border-bottom:1px solid var(--color-line);">${d}</td></tr>`).join("")}</tbody>
        </table>
        <p style="margin-top:16px;color:var(--color-text-muted);font-size:0.85rem;">Epävarma koostasi? Mittaa olemassa oleva sormuksesi sisähalkaisija tai käy myymälässämme ilmaisessa sormuskoon mittauksessa.</p>
      </div>
    </div>`;
}

function lightboxMarkup() {
  return `
    <div class="modal" id="lightbox-modal">
      <div class="modal__backdrop" data-close-lightbox></div>
      <div class="modal__dialog modal__dialog--wide" style="text-align:center;padding:16px;">
        <button class="modal__close" data-close-lightbox aria-label="Sulje">${icons.close}</button>
        <img id="lightbox-image" src="" alt="" style="max-width:100%;max-height:80vh;border-radius:6px;"/>
      </div>
    </div>`;
}

function jsonLdMarkup(product, metal) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: product.images[metal],
    description: product.shortDescription,
    sku: product.id,
    ...(product.reviewCount > 0 && product.rating != null
      ? { aggregateRating: { "@type": "AggregateRating", ratingValue: product.rating, reviewCount: product.reviewCount } }
      : {}),
    offers: {
      "@type": "Offer",
      priceCurrency: "EUR",
      price: product.price,
      availability: product.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };
  return `<script type="application/ld+json">${JSON.stringify(data)}</script>`;
}

export async function initProductPage() {
  const id = getQueryParam("id");
  const product = getProductById(id);
  const root = document.getElementById("product-detail-root");
  if (!root) return;

  if (!product) {
    root.innerHTML = `<div class="section container" style="text-align:center;">
      <h1>Tuotetta ei löytynyt</h1>
      <p>Valitettavasti etsimääsi tuotetta ei ole saatavilla.</p>
      <a class="btn btn--primary" href="kauppa.html" style="margin-top:16px;">Takaisin kauppaan</a>
    </div>`;
    return;
  }

  document.title = `${product.name} | Kiuru Home & Jewelry`;
  addRecentlyViewed(product.id);

  const { stores } = await import("../data/stores.js");
  const selectedStoreId = localStorage.getItem("kiuru-selected-store") || stores[0].id;
  const store = stores.find((s) => s.id === selectedStoreId) || stores[0];

  let metal = product.metals[0];

  root.innerHTML = `
    ${breadcrumbMarkup(product)}
    <div class="product-detail-grid" style="display:grid;grid-template-columns:1.1fr 1fr;gap:48px;">
      <div id="pdp-gallery">${galleryMarkup(product.images[metal], product.name)}</div>
      <div>
        <h1 style="margin-bottom:8px;">${product.name}</h1>
        <p style="color:var(--color-text-muted);font-size:0.85rem;margin-bottom:8px;">Tuotenumero: ${product.id.toUpperCase()}</p>
        ${renderRating(product.rating, product.reviewCount)}
        <p style="font-size:1.6rem;font-weight:600;margin:12px 0;">${formatPrice(product.price)}</p>
        <p style="color:var(--color-text-muted);font-size:0.85rem;margin-bottom:16px;">Hinta maksetaan myymälässä noudon yhteydessä.</p>
        <p style="margin-bottom:16px;">${product.shortDescription}</p>

        ${metalSwatchesMarkup(product)}
        ${variantPillsMarkup(product)}

        <div class="field">
          <label class="checkbox-field"><input type="checkbox" id="gift-wrap"/> Lahjapaketointi</label>
        </div>

        <div class="field__row" style="gap:16px;margin-bottom:16px;">
          <div class="cart-line__qty">
            <button type="button" id="qty-decrease" aria-label="Vähennä määrää">${icons.minus}</button>
            <span id="qty-value">1</span>
            <button type="button" id="qty-increase" aria-label="Lisää määrää">${icons.plus}</button>
          </div>
          <button type="button" class="btn btn--primary" style="flex:1;" id="reserve-btn" ${product.inStock ? "" : "disabled"}>${product.inStock ? "Varaa noudettavaksi" : "Loppuunmyyty"}</button>
          <button type="button" class="icon-btn" id="pdp-wishlist" aria-label="Lisää suosikkeihin" aria-pressed="${isWishlisted(product.id)}" style="border:1px solid var(--color-line);">${icons.heart}</button>
        </div>

        ${pickupInfoMarkup(product, store.name)}

        <ul style="display:flex;flex-direction:column;gap:8px;font-size:0.85rem;color:var(--color-text-muted);margin:16px 0;padding:16px 0;border-top:1px solid var(--color-line);border-bottom:1px solid var(--color-line);">
          <li>${icons.storeFront} Nouto ja maksu myymälässä Kiuruvedellä</li>
          <li>${icons.check} Peruuta varaus milloin tahansa veloituksetta</li>        </ul>

        <div id="pdp-accordions">${accordionMarkup(product)}</div>
      </div>
    </div>

    <section class="section" data-reveal>
      <h2 style="margin-bottom:24px;">Täydennä kokonaisuus</h2>
      <div class="product-grid" id="complete-the-look"></div>
    </section>

    <section class="section section--mist" data-reveal>
      <h2 style="margin-bottom:24px;">Saatat pitää myös näistä</h2>
      <div class="product-grid" id="pdp-related"></div>
    </section>

    <section class="section" id="pdp-recently-viewed-section" data-reveal>
      <h2 style="margin-bottom:24px;">Viimeksi katsotut</h2>
      <div class="product-grid" id="pdp-recently-viewed"></div>
    </section>

    <section class="section section--mist" data-reveal>
      <h2 style="margin-bottom:24px;">Asiakasarvostelut</h2>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:24px;">
        <div class="promo-card__body" style="border:1px solid var(--color-line);border-radius:6px;padding:20px;">
          ${renderRating(5, 1)}
          <p style="margin:8px 0;">”Kaunis koru ja varaus oli nopeasti noudettavissa myymälästä!”</p>
          <strong>Asiakas A.</strong>
          <!-- PLACEHOLDER – korvaa oikeilla arvosteluilla -->
        </div>
        <div class="promo-card__body" style="border:1px solid var(--color-line);border-radius:6px;padding:20px;">
          ${renderRating(4, 1)}
          <p style="margin:8px 0;">”Laadukas tuote, vastasi odotuksia.”</p>
          <strong>Asiakas B.</strong>
          <!-- PLACEHOLDER – korvaa oikeilla arvosteluilla -->
        </div>
      </div>
    </section>

    ${ringSizeModalMarkup()}
    ${lightboxMarkup()}
    <div id="pdp-jsonld">${jsonLdMarkup(product, metal)}</div>
  `;

  wireGallery(product, metal);
  wireMetalSwitch();
  wireVariantPills();
  wireQuantity();
  wireReservation(product, () => metal);
  wireWishlistButton(product);
  wireAccordions();
  wireRingSizeModal();
  wireLightbox();
  renderRelatedSections(product);

  function wireMetalSwitch() {
    root.querySelectorAll("[data-pdp-metal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        metal = btn.dataset.pdpMetal;
        root.querySelectorAll("[data-pdp-metal]").forEach((b) => b.classList.toggle("is-selected", b === btn));
        root.querySelector("#selected-metal-label").textContent = METAL_LABELS[metal];
        document.getElementById("pdp-gallery").innerHTML = galleryMarkup(product.images[metal], product.name);
        wireGallery(product, metal);
        wireLightbox();
      });
    });
  }
}

function wireGallery(product, metal) {
  const thumbs = document.querySelectorAll("#gallery-thumbs .product-gallery__thumb");
  const mainImg = document.getElementById("gallery-main-image");
  thumbs.forEach((thumb) => {
    thumb.addEventListener("click", () => {
      thumbs.forEach((t) => t.classList.remove("is-selected"));
      thumb.classList.add("is-selected");
      mainImg.src = product.images[metal][Number(thumb.dataset.galleryIndex)];
    });
  });
}

function wireVariantPills() {
  const pills = document.querySelectorAll("#variant-pills .time-pill");
  pills.forEach((pill) => {
    pill.addEventListener("click", () => {
      pills.forEach((p) => p.classList.remove("is-selected"));
      pill.classList.add("is-selected");
    });
  });
}


function wireQuantity() {
  const valueEl = document.getElementById("qty-value");
  document.getElementById("qty-increase").addEventListener("click", () => {
    valueEl.textContent = String(Number(valueEl.textContent) + 1);
  });
  document.getElementById("qty-decrease").addEventListener("click", () => {
    valueEl.textContent = String(Math.max(1, Number(valueEl.textContent) - 1));
  });
}

function wireReservation(product, getMetal) {
  document.getElementById("reserve-btn").addEventListener("click", () => {
    const quantity = Number(document.getElementById("qty-value").textContent);
    const variantPill = document.querySelector("#variant-pills .time-pill.is-selected");
    const variant = variantPill ? variantPill.dataset.variant : null;
    const giftWrap = document.getElementById("gift-wrap").checked;

    addReservation({ productId: product.id, metal: getMetal(), variant, quantity, giftWrap });
    toast("Lisätty varauksiin ✓");
    window.openMiniReservations?.();
  });
}

function wireWishlistButton(product) {
  const btn = document.getElementById("pdp-wishlist");
  btn.addEventListener("click", () => {
    const added = toggleWishlist(product.id);
    btn.classList.toggle("is-active", added);
    btn.setAttribute("aria-pressed", String(added));
    toast(added ? "Lisätty suosikkeihin" : "Poistettu suosikeista");
  });
}

function wireAccordions() {
  document.querySelectorAll("#pdp-accordions .accordion-item__trigger").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const expanded = trigger.getAttribute("aria-expanded") === "true";
      trigger.setAttribute("aria-expanded", String(!expanded));
      document.getElementById(trigger.getAttribute("aria-controls")).classList.toggle("is-open", !expanded);
    });
  });
}

function wireRingSizeModal() {
  const openBtn = document.getElementById("open-ring-size-guide");
  const modal = document.getElementById("ring-size-modal");
  if (!openBtn || !modal) return;
  openBtn.addEventListener("click", () => {
    modal.classList.add("is-open");
    trapFocus(modal.querySelector(".modal__dialog"));
  });
  modal.querySelectorAll("[data-close-ringsize]").forEach((el) =>
    el.addEventListener("click", () => modal.classList.remove("is-open"))
  );
}

function wireLightbox() {
  const trigger = document.getElementById("gallery-zoom-trigger");
  const modal = document.getElementById("lightbox-modal");
  if (!trigger || !modal) return;
  trigger.addEventListener("click", () => {
    const mainImg = document.getElementById("gallery-main-image");
    document.getElementById("lightbox-image").src = mainImg.src;
    document.getElementById("lightbox-image").alt = mainImg.alt;
    modal.classList.add("is-open");
    trapFocus(modal.querySelector(".modal__dialog"));
  });
  modal.querySelectorAll("[data-close-lightbox]").forEach((el) =>
    el.addEventListener("click", () => modal.classList.remove("is-open"))
  );
}

function renderRelatedSections(product) {
  const sameCategory = products.filter((p) => p.category === product.category && p.id !== product.id);
  const completeTheLook = sameCategory.slice(0, 4);
  const related = products.filter((p) => p.id !== product.id && p.category !== product.category).slice(0, 4);

  renderProductRow(document.getElementById("complete-the-look"), completeTheLook.length ? completeTheLook : sameCategory.slice(0, 4));
  renderProductRow(document.getElementById("pdp-related"), related);

  const recentIds = getRecentlyViewed(product.id);
  const recentSection = document.getElementById("pdp-recently-viewed-section");
  if (recentIds.length === 0) {
    recentSection.hidden = true;
  } else {
    const recentProducts = recentIds.map((id) => getProductById(id)).filter(Boolean);
    renderProductRow(document.getElementById("pdp-recently-viewed"), recentProducts);
  }
}
