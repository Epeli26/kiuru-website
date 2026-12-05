// ============================================================================
// Kiuru Home & Jewelry — live gold price (ostamme-kultaa.html)
// Shows the world-market gold price in euros per gram for common purities.
// Data: gold-api.com (free, no key). Refreshes every minute.
// ============================================================================

const ENDPOINT = "https://api.gold-api.com/price/XAU/EUR";
const REFRESH_MS = 60_000;
const GRAMS_PER_TROY_OUNCE = 31.1034768;

// Finnish hallmark (fineness) and the karat it corresponds to.
const PURITIES = [
  { label: "24 K", hallmark: "999", fineness: 0.999 },
  { label: "22 K", hallmark: "916", fineness: 0.916 },
  { label: "18 K", hallmark: "750", fineness: 0.75 },
  { label: "14 K", hallmark: "585", fineness: 0.585 },
  { label: "9 K", hallmark: "375", fineness: 0.375 },
];

const euro = new Intl.NumberFormat("fi-FI", { style: "currency", currency: "EUR", minimumFractionDigits: 2, maximumFractionDigits: 2 });
const time = new Intl.DateTimeFormat("fi-FI", { day: "numeric", month: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" });

export function initGoldPrice(root) {
  if (!root) return;
  const rowsEl = root.querySelector("[data-gold-rows]");
  const statusEl = root.querySelector("[data-gold-status]");

  async function refresh() {
    try {
      const response = await fetch(ENDPOINT, { headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      const perGram = Number(data.price) / GRAMS_PER_TROY_OUNCE;
      if (!Number.isFinite(perGram) || perGram <= 0) throw new Error("invalid price");

      rowsEl.innerHTML = PURITIES.map(
        (p) => `<tr>
          <th scope="row" style="text-align:left;padding:10px 0;font-weight:600;">${p.label} <span style="color:var(--color-text-muted);font-weight:400;">(${p.hallmark})</span></th>
          <td style="text-align:right;padding:10px 0;font-variant-numeric:tabular-nums;">${euro.format(perGram * p.fineness)} / g</td>
        </tr>`
      ).join("");
      const updated = data.updatedAt ? new Date(data.updatedAt) : new Date();
      statusEl.textContent = `Päivitetty ${time.format(updated)}`;
      root.dataset.state = "ok";
    } catch (err) {
      console.error("Gold price fetch failed:", err);
      // Keep the last good prices on screen if we have them.
      if (root.dataset.state !== "ok") {
        rowsEl.innerHTML = `<tr><td colspan="2" style="padding:10px 0;color:var(--color-text-muted);">Kullan hintaa ei saatu juuri nyt. Yritämme uudelleen hetken kuluttua.</td></tr>`;
      }
      statusEl.textContent = "Hinnan päivitys epäonnistui – yritetään uudelleen";
    }
  }

  refresh();
  setInterval(() => {
    if (!document.hidden) refresh();
  }, REFRESH_MS);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) refresh();
  });
}
