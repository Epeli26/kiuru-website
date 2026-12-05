// ============================================================================
// Kiuru Home & Jewelry — wishlist (suosikit)
// Simple localStorage-backed list of favorited product ids.
// ============================================================================

import { readStorage, writeStorage } from "./utils.js";
import { getProductById } from "../data/products.js";

const WISHLIST_KEY = "kiuru-wishlist";

function notifyChange() {
  window.dispatchEvent(new CustomEvent("wishlist:change"));
}

/** Returns the array of favorited product ids. */
export function getWishlist() {
  return readStorage(WISHLIST_KEY, []);
}

export function isWishlisted(productId) {
  return getWishlist().includes(productId);
}

/** Toggles a product's wishlist state and returns the new state (true = added). */
export function toggleWishlist(productId) {
  const list = getWishlist();
  const index = list.indexOf(productId);
  let added;
  if (index === -1) {
    list.push(productId);
    added = true;
  } else {
    list.splice(index, 1);
    added = false;
  }
  writeStorage(WISHLIST_KEY, list);
  notifyChange();
  return added;
}

export function getWishlistCount() {
  return getWishlist().length;
}

/** Returns the full product objects currently in the wishlist. */
export function getWishlistProducts() {
  return getWishlist()
    .map((id) => getProductById(id))
    .filter(Boolean);
}

/** Renders the suosikit.html page: product grid + empty state. */
export async function initWishlistPage() {
  const grid = document.getElementById("wishlist-grid");
  const emptyState = document.getElementById("wishlist-empty");
  if (!grid) return;
  const { renderProductRow } = await import("./shop.js");

  function render() {
    const items = getWishlistProducts();
    if (items.length === 0) {
      grid.innerHTML = "";
      emptyState.hidden = false;
      return;
    }
    emptyState.hidden = true;
    renderProductRow(grid, items);
  }

  window.addEventListener("wishlist:change", render);
  render();
}
