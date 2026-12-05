// ============================================================================
// Kiuru Home & Jewelry — product reservations
// Customers reserve products online and pick them up (and pay) in the
// Kiuruvesi store — there is no online ordering or checkout. Persists
// reservation lines to localStorage. Each line is uniquely identified by
// product id + chosen metal + chosen variant + engraving text, so the same
// product with different options becomes its own row.
// ============================================================================

import { readStorage, writeStorage, formatPrice, icons, METAL_LABELS } from "./utils.js";
import { getProductById } from "../data/products.js";
import { stores } from "../data/stores.js";

const RESERVATIONS_KEY = "kiuru-reservations";

function buildLineId({ productId, metal, variant, engravingText }) {
  return [productId, metal, variant || "", engravingText || ""].join("::");
}

function notifyChange() {
  window.dispatchEvent(new CustomEvent("reservation:change"));
}

/** Returns the full array of reservation line items. */
export function getReservations() {
  return readStorage(RESERVATIONS_KEY, []);
}

function saveReservations(list) {
  writeStorage(RESERVATIONS_KEY, list);
  notifyChange();
}

/**
 * Reserves a product for in-store pickup. If an identical line (same
 * product, metal, variant and engraving) already exists, its quantity is
 * increased instead of creating a duplicate row.
 */
export function addReservation({
  productId,
  metal,
  variant = null,
  quantity = 1,
  engravingText = "",
  giftWrap = false,
}) {
  const list = getReservations();
  const lineId = buildLineId({ productId, metal, variant, engravingText });
  const existing = list.find((line) => line.lineId === lineId);
  if (existing) {
    existing.quantity += quantity;
  } else {
    list.push({ lineId, productId, metal, variant, quantity, engravingText, giftWrap });
  }
  saveReservations(list);
}

/** Sets the exact quantity for a line item (removes it if 0 or less). */
export function setQuantity(lineId, quantity) {
  let list = getReservations();
  if (quantity <= 0) {
    list = list.filter((line) => line.lineId !== lineId);
  } else {
    const line = list.find((l) => l.lineId === lineId);
    if (line) line.quantity = quantity;
  }
  saveReservations(list);
}

/** Removes a line item entirely. */
export function removeLine(lineId) {
  saveReservations(getReservations().filter((line) => line.lineId !== lineId));
}

/** Clears all reservations (used after the demo pickup confirmation). */
export function clearReservations() {
  saveReservations([]);
}

/** Returns reservation lines enriched with their resolved product data and price. */
export function getEnrichedReservations() {
  return getReservations()
    .map((line) => {
      const product = getProductById(line.productId);
      if (!product) return null;
      return { ...line, product, lineTotal: product.price * line.quantity };
    })
    .filter(Boolean);
}

/** Total number of reserved items (sum of quantities). */
export function getReservationCount() {
  return getReservations().reduce((sum, line) => sum + line.quantity, 0);
}

/** Estimated total in euros, paid in store at pickup (informational only). */
export function getSubtotal() {
  return getEnrichedReservations().reduce((sum, line) => sum + line.lineTotal, 0);
}

// ---------------------------------------------------------------- Rendering
/** Builds the markup for one reservation line (shared by the drawer and varaukset.html). */
export function renderReservationLine(line) {
  const metalLabel = METAL_LABELS[line.metal] || line.metal;
  const metaParts = [metalLabel];
  if (line.variant) metaParts.push(line.variant);
  if (line.engravingText) metaParts.push(`Kaiverrus: “${line.engravingText}”`);
  if (line.giftWrap) metaParts.push("Lahjapaketti");

  return `
    <div class="cart-line" data-line-id="${line.lineId}">
      <div class="cart-line__image"><img src="${line.product.images[line.metal][0]}" alt="${line.product.name}" loading="lazy"/></div>
      <div>
        <a href="tuote.html?id=${line.product.id}" class="cart-line__name">${line.product.name}</a>
        <div class="cart-line__meta">${metaParts.join(" · ")}</div>
        <div class="cart-line__qty">
          <button type="button" data-qty-action="decrease" aria-label="Vähennä määrää">${icons.minus}</button>
          <span>${line.quantity}</span>
          <button type="button" data-qty-action="increase" aria-label="Lisää määrää">${icons.plus}</button>
        </div>
        <button type="button" class="cart-line__remove" data-action="remove-line">Poista</button>
      </div>
      <div class="cart-line__price">${formatPrice(line.lineTotal)}</div>
    </div>`;
}

function wireReservationLineEvents(container) {
  container.querySelectorAll("[data-line-id]").forEach((lineEl) => {
    const lineId = lineEl.dataset.lineId;
    const line = getReservations().find((l) => l.lineId === lineId);
    if (!line) return;
    lineEl.querySelector('[data-qty-action="increase"]')?.addEventListener("click", () => {
      setQuantity(lineId, line.quantity + 1);
    });
    lineEl.querySelector('[data-qty-action="decrease"]')?.addEventListener("click", () => {
      setQuantity(lineId, line.quantity - 1);
    });
    lineEl.querySelector('[data-action="remove-line"]')?.addEventListener("click", () => {
      removeLine(lineId);
    });
  });
}

/** Renders the reservation drawer body + footer. Called on every reservation change. */
export function renderReservationDrawer(bodyEl, footerEl) {
  if (!bodyEl || !footerEl) return;
  const lines = getEnrichedReservations();
  const store = stores[0];

  if (lines.length === 0) {
    bodyEl.innerHTML = `
      <div class="cart-empty">
        <p>Et ole vielä varannut tuotteita.</p>
        <a class="btn btn--primary" href="kauppa.html" style="margin-top:16px;">Selaa tuotteita</a>
      </div>`;
    footerEl.innerHTML = "";
    return;
  }

  bodyEl.innerHTML = lines.map(renderReservationLine).join("");
  wireReservationLineEvents(bodyEl);

  footerEl.innerHTML = `
    <p style="font-size:var(--fs-small);color:var(--color-text-muted);margin-bottom:12px;">
      ${icons.storeFront} Noudettavissa myymälästä: <strong>${store.name}</strong>. Maksu tapahtuu noudon yhteydessä.
    </p>
    <div class="cart-subtotal-row"><span>Arvioitu yhteensä</span><span>${formatPrice(getSubtotal())}</span></div>
    <a class="btn btn--primary btn--block" href="varaukset.html">Näytä kaikki varaukset</a>
    <button class="btn btn--secondary btn--block" style="margin-top:8px;" data-action="confirm-reservation">Vahvista varaus</button>
  `;

  footerEl.querySelector('[data-action="confirm-reservation"]')?.addEventListener("click", () => {
    window.dispatchEvent(new CustomEvent("reservation:confirm"));
  });
}

// ---------------------------------------------------------------- varaukset.html full page
/** Renders the full reservations page (varaukset.html): lines + summary box. */
export async function initReservationsPage() {
  const linesEl = document.getElementById("reservation-page-lines");
  const summaryEl = document.getElementById("reservation-page-summary");
  const emptyEl = document.getElementById("reservation-page-empty");
  const gridEl = document.getElementById("reservation-page-grid");
  if (!linesEl) return;

  const { toast } = await import("./utils.js");
  const { toggleWishlist } = await import("./wishlist.js");
  const store = stores[0];

  function render() {
    const lines = getEnrichedReservations();
    if (lines.length === 0) {
      linesEl.innerHTML = "";
      summaryEl.innerHTML = "";
      emptyEl.hidden = false;
      if (gridEl) gridEl.hidden = true;
      return;
    }
    emptyEl.hidden = true;
    if (gridEl) gridEl.hidden = false;

    linesEl.innerHTML = lines
      .map((line) => {
        const base = renderReservationLine(line);
        return base.replace(
          '<button type="button" class="cart-line__remove" data-action="remove-line">Poista</button>',
          `<button type="button" class="cart-line__remove" data-action="remove-line">Poista</button>
           <button type="button" class="cart-line__remove" data-action="move-to-wishlist" style="margin-left:12px;">Siirrä suosikkeihin</button>`
        );
      })
      .join("");

    wireReservationLineEvents(linesEl);
    linesEl.querySelectorAll('[data-line-id] [data-action="move-to-wishlist"]').forEach((btn) => {
      const lineEl = btn.closest("[data-line-id]");
      const lineId = lineEl.dataset.lineId;
      btn.addEventListener("click", () => {
        const line = getReservations().find((l) => l.lineId === lineId);
        if (line) {
          toggleWishlist(line.productId);
          removeLine(lineId);
          toast("Siirretty suosikkeihin");
        }
      });
    });

    const subtotal = getSubtotal();

    summaryEl.innerHTML = `
      <h2 style="margin-bottom:16px;">Yhteenveto</h2>
      <p style="font-size:var(--fs-small);color:var(--color-text-muted);margin-bottom:16px;">
        ${icons.storeFront} Noudettavissa myymälästä: <strong>${store.name}</strong><br/>
        ${store.address}
      </p>
      <div class="cart-subtotal-row"><span>Arvioitu yhteensä</span><span>${formatPrice(subtotal)}</span></div>
      <p style="font-size:0.75rem;color:var(--color-text-muted);margin:8px 0 16px;">Lopullinen hinta vahvistetaan ja maksetaan myymälässä noudon yhteydessä.</p>
      <button class="btn btn--primary btn--block" id="confirm-reservation-btn">Vahvista varaus</button>
    `;

    summaryEl.querySelector("#confirm-reservation-btn").addEventListener("click", () => {
      window.dispatchEvent(new CustomEvent("reservation:confirm"));
    });
  }

  window.addEventListener("reservation:change", render);
  render();

  // "Sopii yhteen" suggestion row at the bottom of the page.
  const suggestionsEl = document.getElementById("reservation-suggestions");
  if (suggestionsEl) {
    const { products } = await import("../data/products.js");
    const { renderProductRow } = await import("./shop.js");
    renderProductRow(suggestionsEl, products.slice().sort((a, b) => b.rating - a.rating).slice(0, 4));
  }
}
