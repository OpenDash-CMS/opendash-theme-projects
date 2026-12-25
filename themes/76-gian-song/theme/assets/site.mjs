// Gian Sống progressive enhancements: submenu Escape handling, live countdown tick, swatch toggle, slider nav, header search toggle, subpage interactive tools

function closeOpenSubmenus() {
  const openSubs = document.querySelectorAll("details.od-menu-sub[open]");
  if (!openSubs.length) return false;
  openSubs.forEach((d) => d.removeAttribute("open"));
  return true;
}

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (closeOpenSubmenus()) {
    event.preventDefault();
    event.stopPropagation();
  }
  const openSearch = document.querySelector(".gs-col-tools .od-product-search.is-open");
  if (openSearch) {
    openSearch.classList.remove("is-open");
  }
});

document.addEventListener("click", (event) => {
  const target = event.target instanceof Element ? event.target : null;
  if (!target) return;
  if (!target.closest("details.od-menu-sub")) {
    closeOpenSubmenus();
  }
  const searchWrap = document.querySelector(".gs-col-tools .od-product-search");
  if (searchWrap && !target.closest(".gs-col-tools .od-product-search")) {
    searchWrap.classList.remove("is-open");
  }

  const swatchBtn = target.closest("[data-gs-swatch-img]");
  if (swatchBtn) {
    const card = swatchBtn.closest("[data-gs-card]");
    const img = card ? card.querySelector("[data-gs-main-img]") : null;
    const nextUrl = swatchBtn.getAttribute("data-gs-swatch-img");
    if (card && img && nextUrl) {
      img.setAttribute("src", nextUrl);
      const group = swatchBtn.parentElement;
      if (group) {
        group.querySelectorAll("[data-gs-swatch-img]").forEach((btn) => {
          btn.classList.toggle("is-active", btn === swatchBtn);
        });
      }
    }
  }
});

function initHeaderSearchToggle() {
  const wrap = document.querySelector(".gs-col-tools .od-product-search");
  if (!wrap) return;
  const input = wrap.querySelector("[data-od-product-search-input], input");
  const btn = wrap.querySelector("button[type='submit']");
  if (!btn || !input) return;
  btn.addEventListener("click", (e) => {
    if (!wrap.classList.contains("is-open")) {
      e.preventDefault();
      wrap.classList.add("is-open");
      setTimeout(() => input.focus(), 40);
    }
  });
}

function initCountdowns() {
  const timers = document.querySelectorAll("[data-gs-countdown]");
  if (!timers.length) return;
  const pad = (n) => String(Math.max(0, Math.floor(n))).padStart(2, "0");
  const tick = () => {
    const now = Date.now();
    timers.forEach((el) => {
      const raw = el.getAttribute("data-gs-countdown") || "";
      const target = Date.parse(raw);
      if (!Number.isFinite(target) || target <= now) return;
      let diff = Math.floor((target - now) / 1000);
      const days = Math.floor(diff / 86400);
      diff %= 86400;
      const hours = Math.floor(diff / 3600);
      diff %= 3600;
      const mins = Math.floor(diff / 60);
      const secs = diff % 60;
      const set = (unit, val) => {
        const node = el.querySelector(`[data-unit="${unit}"]`);
        if (node) node.textContent = pad(val);
      };
      set("days", days);
      set("hours", hours);
      set("minutes", mins);
      set("seconds", secs);
    });
  };
  tick();
  setInterval(tick, 1000);
}

function initLightboxEagerImages() {
  document.querySelectorAll("img[loading='lazy']").forEach((img) => {
    if (
      img.closest("dialog.od-lightbox-dialog") ||
      img.closest(".od-slider") ||
      img.closest(".od-product-slider") ||
      img.closest("[data-gs-showcase]") ||
      img.closest("[data-gs-blog-slider]") ||
      img.closest(".gs-mosaic") ||
      img.closest(".gs-brands-section") ||
      img.closest(".gs-blogs-section") ||
      img.closest(".gs-stores") ||
      img.closest(".gs-project-card")
    ) {
      img.loading = "eager";
    }
  });
}

initLightboxEagerImages();

function initShowcaseSliders() {
  document.querySelectorAll("[data-gs-showcase]").forEach((root) => {
    const track = root.querySelector("[data-gs-showcase-track]");
    const prev = root.querySelector("[data-gs-showcase-prev]");
    const next = root.querySelector("[data-gs-showcase-next]");
    if (!track || !prev || !next) return;
    const scrollByCard = (dir) => {
      const card = track.firstElementChild;
      const step = card ? card.getBoundingClientRect().width + 18 : 280;
      track.scrollBy({ left: dir * step, behavior: "smooth" });
    };
    prev.addEventListener("click", () => scrollByCard(-1));
    next.addEventListener("click", () => scrollByCard(1));
  });
}

function initBlogSliderControls() {
  document.querySelectorAll("[data-gs-blog-slider]").forEach((root) => {
    const track = root.querySelector("[data-gs-blog-track]");
    const prev = root.querySelector("[data-gs-blog-prev]");
    const next = root.querySelector("[data-gs-blog-next]");
    if (!track || !prev || !next) return;
    const scrollByPost = (dir) => {
      const card = track.firstElementChild;
      const step = card ? card.getBoundingClientRect().width + 24 : 340;
      track.scrollBy({ left: dir * step, behavior: "smooth" });
    };
    prev.addEventListener("click", () => scrollByPost(-1));
    next.addEventListener("click", () => scrollByPost(1));
  });
}

function initCostEstimator() {
  document.querySelectorAll("[data-gs-estimator]").forEach((root) => {
    const form = root.querySelector("[data-gs-estimator-form]");
    const areaInput = root.querySelector("[data-gs-est-area]");
    const typeSelect = root.querySelector("[data-gs-est-type]");
    const styleSelect = root.querySelector("[data-gs-est-style]");
    const tierSelect = root.querySelector("[data-gs-est-tier]");
    const totalEl = root.querySelector("[data-gs-est-total]");
    const rateEl = root.querySelector("[data-gs-est-rate]");
    const areaOutEl = root.querySelector("[data-gs-est-area-out]");
    if (!form || !areaInput || !typeSelect || !styleSelect || !tierSelect || !totalEl) return;

    const baseRate = parseFloat(root.getAttribute("data-base-rate") || "3.5") || 3.5;
    const fmt = (vnd) => Math.round(vnd).toLocaleString("vi-VN") + "đ";

    const compute = () => {
      const rawArea = parseFloat(areaInput.value || "80");
      const area = Number.isFinite(rawArea) ? Math.min(2000, Math.max(15, rawArea)) : 80;
      const mType = parseFloat(typeSelect.value || "1") || 1;
      const mStyle = parseFloat(styleSelect.value || "1") || 1;
      const mTier = parseFloat(tierSelect.value || "1") || 1;
      const perSqm = baseRate * 1000000 * mType * mStyle * mTier;
      const total = area * perSqm;
      totalEl.textContent = fmt(total);
      if (rateEl) rateEl.textContent = fmt(perSqm);
      if (areaOutEl) areaOutEl.textContent = String(area);
    };

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      compute();
    });
    [areaInput, typeSelect, styleSelect, tierSelect].forEach((el) => {
      el.addEventListener("change", compute);
    });
    compute();
  });
}

function initStoreLocator() {
  document.querySelectorAll("[data-gs-stores]").forEach((root) => {
    const citySel = root.querySelector("[data-gs-store-city]");
    const distSel = root.querySelector("[data-gs-store-district]");
    const cards = Array.from(root.querySelectorAll("[data-gs-store-item]"));
    const pName = root.querySelector("[data-gs-preview-name]");
    const pAddr = root.querySelector("[data-gs-preview-address]");
    const pHours = root.querySelector("[data-gs-preview-hours]");
    const pHotline = root.querySelector("[data-gs-preview-hotline]");
    if (!cards.length) return;

    const selectCard = (card) => {
      cards.forEach((c) => c.classList.toggle("is-active", c === card));
      if (pName) pName.textContent = card.getAttribute("data-name") || "";
      if (pAddr) pAddr.textContent = card.getAttribute("data-address") || "";
      if (pHours) pHours.textContent = card.getAttribute("data-hours") || "";
      if (pHotline) pHotline.textContent = card.getAttribute("data-hotline") || "";
    };

    const filterCards = () => {
      const city = citySel ? citySel.value : "";
      const dist = distSel ? distSel.value : "";
      let firstVisible = null;
      cards.forEach((card) => {
        const okCity = !city || card.getAttribute("data-city") === city;
        const okDist = !dist || card.getAttribute("data-district") === dist;
        const visible = okCity && okDist;
        card.hidden = !visible;
        if (visible && !firstVisible) firstVisible = card;
      });
      if (firstVisible && !cards.some((c) => !c.hidden && c.classList.contains("is-active"))) {
        selectCard(firstVisible);
      }
    };

    cards.forEach((card) => {
      card.addEventListener("click", () => selectCard(card));
    });
    if (citySel) citySel.addEventListener("change", filterCards);
    if (distSel) distSel.addEventListener("change", filterCards);
  });
}

function initCatalogSortAutoSubmit() {
  document.querySelectorAll(".gs-shop-sort-col select[name='sort'], .gs-tax-sort-form select[name='sort']").forEach((sel) => {
    sel.addEventListener("change", () => {
      const form = sel.closest("form");
      if (form) form.submit();
    });
  });
}

function initMobileShopFilters() {
  const sidebar = document.querySelector(".gs-shop-sidebar");
  const btns = document.querySelectorAll("[data-gs-mobile-filter-toggle], [data-node-id='gs-shop-mobile-filter-btn'] a, [data-node-id='gs-shop-mobile-filter-btn']");
  if (!sidebar || !btns.length) return;
  btns.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const open = sidebar.classList.toggle("is-mobile-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });
}

function initProductGalleryArrows() {
  document.querySelectorAll(".gs-main--product [data-od-product-gallery]").forEach((gal) => {
    const thumbs = Array.from(gal.querySelectorAll("[data-od-gallery-thumb]"));
    const mainImg = gal.querySelector("[data-od-gallery-main]");
    const stage = mainImg ? mainImg.parentElement : null;
    if (thumbs.length < 2 || !stage || stage.querySelector("[data-gs-gal-arrow]")) return;
    if (getComputedStyle(stage).position === "static") stage.style.position = "relative";

    const makeArrow = (dir, label, dPath) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `gs-gal-arrow gs-gal-arrow--${dir}`;
      btn.setAttribute("data-gs-gal-arrow", dir);
      btn.setAttribute("aria-label", label);
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("width", "16");
      svg.setAttribute("height", "16");
      svg.setAttribute("fill", "none");
      svg.setAttribute("stroke", "currentColor");
      svg.setAttribute("stroke-width", "2.2");
      svg.setAttribute("stroke-linecap", "round");
      svg.setAttribute("stroke-linejoin", "round");
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", dPath);
      svg.appendChild(path);
      btn.appendChild(svg);
      btn.addEventListener("click", () => {
        const cur = Math.max(0, thumbs.findIndex((t) => t.getAttribute("aria-current") === "true" || t.classList.contains("border-od-primary")));
        const nextIdx = (cur + (dir === "next" ? 1 : -1) + thumbs.length) % thumbs.length;
        thumbs[nextIdx].click();
      });
      stage.appendChild(btn);
    };

    makeArrow("prev", "Ảnh trước", "m15 18-6-6 6-6");
    makeArrow("next", "Ảnh tiếp theo", "m9 18 6-6-6-6");
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initHeaderSearchToggle();
  initCountdowns();
  initLightboxEagerImages();
  initShowcaseSliders();
  initBlogSliderControls();
  initCostEstimator();
  initStoreLocator();
  initCatalogSortAutoSubmit();
  initMobileShopFilters();
  initProductGalleryArrows();
});
