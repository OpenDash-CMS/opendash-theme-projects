/**
 * Ánh Kim — Progressive Enhancement UI Scripts
 */

function initSubmenuEscape() {
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const openSubs = document.querySelectorAll("details.od-menu-sub[open]");
    if (!openSubs.length) return;
    openSubs.forEach((d) => d.removeAttribute("open"));
    event.preventDefault();
    event.stopPropagation();
  });

  document.addEventListener("click", (event) => {
    const openSubs = document.querySelectorAll("details.od-menu-sub[open]");
    if (!openSubs.length) return;
    openSubs.forEach((d) => {
      if (!d.contains(event.target)) {
        d.removeAttribute("open");
      }
    });
  });
}

function initCouponCopy() {
  document.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-ak-copy]");
    if (!btn) return;
    const code = btn.getAttribute("data-ak-copy") || "";
    const copiedLabel = btn.getAttribute("data-ak-copied-label") || "Đã lưu";
    const origLabel = btn.dataset.origLabel || btn.textContent.trim();
    btn.dataset.origLabel = origLabel;

    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function" && code) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    btn.textContent = copiedLabel;
    btn.classList.add("is-copied");
    window.setTimeout(() => {
      btn.textContent = origLabel;
      btn.classList.remove("is-copied");
    }, 1800);
  });
}

function initCountdowns() {
  const nodes = document.querySelectorAll("[data-ak-countdown]");
  if (!nodes.length) return;

  const pad = (n) => String(Math.max(0, Math.floor(n))).padStart(2, "0");

  nodes.forEach((box) => {
    const raw = box.getAttribute("data-ak-countdown") || "";
    let targetMs = Date.parse(raw);
    if (!Number.isFinite(targetMs) || targetMs <= Date.now()) {
      targetMs = Date.now() + 11 * 86400000 + 16 * 3600000 + 54 * 60000 + 27000;
    }

    const dEl = box.querySelector("[data-cd-days]");
    const hEl = box.querySelector("[data-cd-hours]");
    const mEl = box.querySelector("[data-cd-mins]");
    const sEl = box.querySelector("[data-cd-secs]");

    const tick = () => {
      let diff = Math.max(0, Math.floor((targetMs - Date.now()) / 1000));
      const days = Math.floor(diff / 86400);
      diff %= 86400;
      const hours = Math.floor(diff / 3600);
      diff %= 3600;
      const mins = Math.floor(diff / 60);
      const secs = diff % 60;
      if (dEl) dEl.textContent = pad(days);
      if (hEl) hEl.textContent = pad(hours);
      if (mEl) mEl.textContent = pad(mins);
      if (sEl) sEl.textContent = pad(secs);
    };
    tick();
    window.setInterval(tick, 1000);
  });
}

function initLightboxEagerImages() {
  document
    .querySelectorAll('img[data-od-lb-img][loading="lazy"], main img[loading="lazy"]')
    .forEach((img) => {
      img.setAttribute("loading", "eager");
    });
}

function initStoreFilter() {
  const roots = document.querySelectorAll("[data-ak-stores-root]");
  roots.forEach((root) => {
    const citySel = root.querySelector("[data-ak-store-city]");
    const queryInp = root.querySelector("[data-ak-store-query]");
    const cards = [...root.querySelectorAll("[data-ak-store-item]")];
    const emptyEl = root.querySelector("[data-ak-store-empty]");
    const apply = () => {
      const city = (citySel?.value || "").trim().toLowerCase();
      const q = (queryInp?.value || "").trim().toLowerCase();
      let shown = 0;
      cards.forEach((c) => {
        const cCity = (c.getAttribute("data-city") || "").toLowerCase();
        const cText = (c.textContent || "").toLowerCase();
        const ok = (!city || cCity === city) && (!q || cText.includes(q));
        c.hidden = !ok;
        if (ok) shown += 1;
      });
      if (emptyEl) emptyEl.hidden = shown > 0;
    };
    citySel?.addEventListener("change", apply);
    queryInp?.addEventListener("input", apply);
  });
}

function initMobileFacetToggle() {
  const facets = document.querySelector("[data-od-facets]");
  if (!facets || facets.dataset.akToggleInit === "1") return;
  facets.dataset.akToggleInit = "1";

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "ak-mobile-filter-toggle";
  btn.setAttribute("aria-expanded", "false");
  btn.setAttribute("aria-label", "Bộ lọc sản phẩm");

  facets.classList.add("is-collapsed-mobile");
  facets.parentNode.insertBefore(btn, facets);

  btn.addEventListener("click", () => {
    const collapsed = facets.classList.toggle("is-collapsed-mobile");
    btn.setAttribute("aria-expanded", collapsed ? "false" : "true");
  });
}

function boot() {
  initSubmenuEscape();
  initCouponCopy();
  initCountdowns();
  initLightboxEagerImages();
  initStoreFilter();
  initMobileFacetToggle();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot, { once: true });
} else {
  boot();
}
