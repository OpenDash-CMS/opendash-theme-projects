/* Góc Máy — Progressive Enhancement ES Module (0 CDN) */

// 1. Reveal lazy images & enforce synchronous decode immediately (prevents below-fold blank tiles)
const eagerRevealHiddenImgs = (root) => {
  if (!root) return;
  for (const img of root.querySelectorAll("img")) {
    img.loading = "eager";
    img.removeAttribute("loading");
    img.decoding = "sync";
    if (typeof img.decode === "function") img.decode().catch(() => {});
  }
};
eagerRevealHiddenImgs(document);

// 2. Hero Campaign 2-Slide Carousel
for (const hero of document.querySelectorAll("[data-gm-hero]")) {
  const slides = Array.from(hero.querySelectorAll("[data-gm-hero-slide]"));
  const dots = Array.from(hero.querySelectorAll("[data-gm-hero-dot]"));
  const prevBtn = hero.querySelector("[data-gm-hero-prev]");
  const nextBtn = hero.querySelector("[data-gm-hero-next]");
  if (slides.length < 2) continue;

  let index = 0;
  const activate = (nextIdx) => {
    index = ((nextIdx % slides.length) + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const on = i === index;
      slide.classList.toggle("is-active", on);
      if (on) slide.removeAttribute("hidden");
      else slide.setAttribute("hidden", "");
    });
    dots.forEach((dot, i) => {
      const on = i === index;
      dot.classList.toggle("is-active", on);
      dot.setAttribute("aria-selected", on ? "true" : "false");
    });
  };

  prevBtn?.addEventListener("click", () => activate(index - 1));
  nextBtn?.addEventListener("click", () => activate(index + 1));
  dots.forEach((dot, i) => dot.addEventListener("click", () => activate(i)));
}

// 3. Custom Block Tabs (Flash Sale & Product Tabs)
for (const root of document.querySelectorAll("[data-gm-tabs-root]")) {
  const btns = Array.from(root.querySelectorAll("[data-gm-tab-btn]"));
  const panels = Array.from(root.querySelectorAll("[data-gm-tab-panel]"));
  if (!btns.length || !panels.length) continue;

  const selectTab = (idxStr) => {
    btns.forEach((btn) => {
      const active = btn.getAttribute("data-gm-tab-btn") === idxStr;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
    panels.forEach((panel) => {
      const active = panel.getAttribute("data-gm-tab-panel") === idxStr;
      if (active) panel.removeAttribute("hidden");
      else panel.setAttribute("hidden", "");
    });
    requestAnimationFrame(() => eagerRevealHiddenImgs(root));
  };

  btns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idxStr = btn.getAttribute("data-gm-tab-btn");
      if (idxStr !== null) selectTab(idxStr);
    });
  });
}

// 4. Flash Sale Countdown Timer (dynamic numbers only)
const pad2 = (n) => String(Math.max(0, Math.floor(n))).padStart(2, "0");
for (const box of document.querySelectorAll("[data-gm-countdown]")) {
  const raw = box.getAttribute("data-gm-countdown") || "";
  const targetMs = Date.parse(raw);
  const dEl = box.querySelector('[data-gm-cd="days"]');
  const hEl = box.querySelector('[data-gm-cd="hours"]');
  const mEl = box.querySelector('[data-gm-cd="minutes"]');
  const sEl = box.querySelector('[data-gm-cd="seconds"]');
  if (Number.isNaN(targetMs) || !dEl || !hEl || !mEl || !sEl) continue;

  const tick = () => {
    const diffSec = Math.max(0, Math.floor((targetMs - Date.now()) / 1000));
    const days = Math.floor(diffSec / 86400);
    const hours = Math.floor((diffSec % 86400) / 3600);
    const mins = Math.floor((diffSec % 3600) / 60);
    const secs = diffSec % 60;
    dEl.textContent = pad2(days);
    hEl.textContent = pad2(hours);
    mEl.textContent = pad2(mins);
    sEl.textContent = pad2(secs);
  };
  tick();
  window.setInterval(tick, 1000);
}

// 5. Coupon Condition Dialog & Clipboard Copy
for (const btn of document.querySelectorAll("[data-gm-coupon-open]")) {
  btn.addEventListener("click", () => {
    const id = btn.getAttribute("data-gm-coupon-open");
    const dlg = id ? document.querySelector(`[data-gm-coupon-dialog="${id}"]`) : null;
    if (dlg && typeof dlg.showModal === "function") {
      dlg.showModal();
    }
  });
}
for (const dlg of document.querySelectorAll("[data-gm-coupon-dialog]")) {
  dlg.querySelector("[data-gm-coupon-close]")?.addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (ev) => {
    if (ev.target === dlg) dlg.close();
  });
}
for (const btn of document.querySelectorAll("[data-gm-copy]")) {
  btn.addEventListener("click", () => {
    const code = btn.getAttribute("data-gm-copy") || "";
    if (code && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    btn.classList.add("is-copied");
    window.setTimeout(() => btn.classList.remove("is-copied"), 1800);
  });
}

// 6. Showroom Locator Filter & Interactive Pins
for (const loc of document.querySelectorAll("[data-gm-locator]")) {
  const citySel = loc.querySelector("[data-gm-city-filter]");
  const storeSel = loc.querySelector("[data-gm-store-filter]");
  const cards = Array.from(loc.querySelectorAll("[data-gm-store-item]"));
  const pins = Array.from(loc.querySelectorAll(".gm-map-pin-g"));
  const mapTitle = loc.querySelector("[data-gm-map-title]");
  const mapAddr = loc.querySelector("[data-gm-map-addr]");
  const mapPhone = loc.querySelector("[data-gm-map-phone]");

  const activateStore = (idx) => {
    const card = cards[idx];
    if (!card) return;
    cards.forEach((c, i) => c.classList.toggle("is-active", i === idx));
    pins.forEach((p, i) => p.classList.toggle("is-active", i === idx));
    const nm = card.getAttribute("data-gm-store-name") || "";
    const ad = card.getAttribute("data-gm-store-addr") || "";
    const ph = card.getAttribute("data-gm-store-phone") || "";
    if (mapTitle && nm) mapTitle.textContent = nm;
    if (mapAddr && ad) mapAddr.textContent = ad;
    if (mapPhone && ph) mapPhone.textContent = ph;
  };

  const applyFilter = () => {
    const cityVal = citySel?.value || "all";
    const storeVal = storeSel?.value || "all";
    let firstVisible = -1;
    cards.forEach((c, i) => {
      const okCity = cityVal === "all" || c.getAttribute("data-gm-store-city") === cityVal;
      const okStore = storeVal === "all" || c.getAttribute("data-gm-store-item") === storeVal;
      const show = okCity && okStore;
      c.hidden = !show;
      if (show && firstVisible < 0) firstVisible = i;
    });
    if (firstVisible >= 0) activateStore(firstVisible);
  };

  cards.forEach((c, i) => c.addEventListener("click", () => activateStore(i)));
  citySel?.addEventListener("change", applyFilter);
  storeSel?.addEventListener("change", applyFilter);
}

// 7. Close desktop header submenus cleanly on Escape / outside click
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  const openSubs = document.querySelectorAll("details.od-menu-sub[open]");
  if (!openSubs.length) return;
  openSubs.forEach((d) => d.removeAttribute("open"));
  event.preventDefault();
  event.stopPropagation();
});

document.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  document.querySelectorAll("details.od-menu-sub[open]").forEach((d) => {
    if (!d.contains(target)) d.removeAttribute("open");
  });
});

// 8. Footer newsletter placeholder & mobile accordion (excluding brand & newsletter cols)
for (const form of document.querySelectorAll("footer.gm-footer form.builder-contact-form")) {
  const field = form.querySelector(".builder-contact-field");
  const label = field?.querySelector("label");
  const input = field?.querySelector("input");
  const text = label?.textContent?.trim();
  if (input && text && !input.getAttribute("placeholder")) {
    input.setAttribute("placeholder", text);
  }
}

for (const col of document.querySelectorAll("footer.gm-footer .gm-foot-col:not(.gm-foot-nl-col):not(.gm-foot-brand-col)")) {
  const heading = col.querySelector(":scope > .gm-foot-heading");
  if (!heading) continue;
  col.classList.add("is-collapsible");
  heading.setAttribute("role", "button");
  heading.setAttribute("tabindex", "0");
  heading.setAttribute("aria-expanded", "false");
  const toggleCol = () => {
    const open = col.classList.toggle("is-open");
    heading.setAttribute("aria-expanded", open ? "true" : "false");
  };
  heading.addEventListener("click", toggleCol);
  heading.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter" || ev.key === " ") {
      ev.preventDefault();
      toggleCol();
    }
  });
}

// 9. Re-reveal images when switching Core tabs or sliders
for (const tabs of document.querySelectorAll("[data-od-tabs-root], .od-tabs")) {
  tabs.addEventListener("click", (ev) => {
    const btn = ev.target instanceof Element ? ev.target.closest("[role='tab'], button") : null;
    if (!btn) return;
    requestAnimationFrame(() => eagerRevealHiddenImgs(tabs));
  });
}

// 10. Format ISO timestamps to dd/mm/yyyy
for (const el of document.querySelectorAll("time")) {
  const raw = (el.textContent || "").trim();
  if (!/^\d{4}-\d{2}-\d{2}T/.test(raw)) continue;
  const dt = new Date(raw);
  if (Number.isNaN(dt.getTime())) continue;
  el.setAttribute("datetime", raw);
  el.textContent = new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(dt);
}

// 11. Glue VND currency symbol with preceding digit via NBSP to prevent lonely ₫ wraps
const glueCurrencyNodes = () => {
  for (const el of document.querySelectorAll(".tabular-nums, [data-od-price], .od-commerce-cart, .od-commerce-checkout, .od-commerce-product-buy-box")) {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.nodeValue && /\d\s+₫/.test(node.nodeValue)) {
        node.nodeValue = node.nodeValue.replace(/(\d)\s+₫/g, "$1\u00a0₫");
      }
    }
  }
};
glueCurrencyNodes();
const cartRoot = document.querySelector(".od-commerce-cart, .od-commerce-checkout, .od-commerce-product-buy-box");
if (cartRoot && typeof MutationObserver !== "undefined") {
  new MutationObserver(() => glueCurrencyNodes()).observe(cartRoot, { childList: true, subtree: true });
}

// 12. Mobile Catalog Filter Toggle & Price Range Radio Sync (/shop & /product-category/*)
for (const btn of document.querySelectorAll("[data-gm-filter-toggle]")) {
  const layout = btn.closest(".gm-catalog-layout");
  const sidebar = layout?.querySelector("[data-gm-catalog-sidebar]");
  if (!sidebar) continue;
  btn.addEventListener("click", () => {
    const open = sidebar.classList.toggle("is-open");
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  });
}

for (const form of document.querySelectorAll("form[data-od-facets]")) {
  const radios = Array.from(form.querySelectorAll("input[data-gm-price-preset]"));
  const minEl = form.querySelector('input[name="min_price"]');
  const maxEl = form.querySelector('input[name="max_price"]');
  if (!radios.length || !minEl || !maxEl) continue;
  radios.forEach((radio) => {
    radio.addEventListener("change", () => {
      if (!radio.checked) return;
      radios.forEach((other) => {
        if (other !== radio) other.checked = false;
      });
      minEl.value = radio.getAttribute("data-min") || "";
      maxEl.value = radio.getAttribute("data-max") || "";
      if (typeof form.requestSubmit === "function") form.requestSubmit();
      else form.submit();
    });
  });
}
