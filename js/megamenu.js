// ============================================================================
// Kiuru Home & Jewelry — mega menu interactions
// Adds hover (with a short delay), click and full keyboard support to the
// `.main-nav__item` elements rendered by header.js.
// ============================================================================

const OPEN_DELAY = 120;
const CLOSE_DELAY = 200;

export function initMegaMenu(root) {
  const items = root.querySelectorAll(".main-nav__item");

  items.forEach((item) => {
    const trigger = item.querySelector(":scope > button.main-nav__link");
    const menu = item.querySelector(":scope > .mega-menu");
    if (!trigger || !menu) return;

    let openTimer = null;
    let closeTimer = null;

    function openMenu() {
      clearTimeout(closeTimer);
      openTimer = setTimeout(() => {
        closeAllExcept(items, item);
        item.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
      }, OPEN_DELAY);
    }

    function closeMenu() {
      clearTimeout(openTimer);
      closeTimer = setTimeout(() => {
        item.classList.remove("is-open");
        trigger.setAttribute("aria-expanded", "false");
      }, CLOSE_DELAY);
    }

    item.addEventListener("mouseenter", openMenu);
    item.addEventListener("mouseleave", closeMenu);

    trigger.addEventListener("click", () => {
      const isOpen = item.classList.contains("is-open");
      closeAllExcept(items, isOpen ? null : item);
      item.classList.toggle("is-open", !isOpen);
      trigger.setAttribute("aria-expanded", String(!isOpen));
    });

    trigger.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" && !item.classList.contains("is-open")) {
        e.preventDefault();
        item.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
        menu.querySelector("a")?.focus();
      }
      if (e.key === "Escape") {
        item.classList.remove("is-open");
        trigger.setAttribute("aria-expanded", "false");
      }
    });

    menu.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      item.classList.remove("is-open");
      trigger.setAttribute("aria-expanded", "false");
      trigger.focus();
    });

    item.addEventListener("focusout", (e) => {
      if (!item.contains(e.relatedTarget)) {
        item.classList.remove("is-open");
        trigger.setAttribute("aria-expanded", "false");
      }
    });
  });

  document.addEventListener("click", (e) => {
    if (!root.querySelector(".main-nav")?.contains(e.target)) {
      closeAllExcept(items, null);
    }
  });
}

function closeAllExcept(items, keep) {
  items.forEach((item) => {
    if (item === keep) return;
    const trigger = item.querySelector(":scope > button.main-nav__link");
    item.classList.remove("is-open");
    trigger?.setAttribute("aria-expanded", "false");
  });
}
