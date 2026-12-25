// Progressive enhancement for Viet Quang Electro theme

// 1. Close open header <details class="od-menu-sub"> and video dialogs on Escape / outside click
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  const openSubs = document.querySelectorAll("details.od-menu-sub[open]");
  if (openSubs.length) {
    openSubs.forEach((d) => d.removeAttribute("open"));
    event.preventDefault();
    event.stopPropagation();
    return;
  }
  const openVideoDlg = document.querySelector("dialog[data-vq-video-dialog][open]");
  if (openVideoDlg && typeof openVideoDlg.close === "function") {
    openVideoDlg.close();
  }
});

document.addEventListener("click", (event) => {
  const openSubs = document.querySelectorAll("details.od-menu-sub[open]");
  openSubs.forEach((details) => {
    if (!details.contains(event.target)) {
      details.removeAttribute("open");
    }
  });
});

// 2. Custom tablists (Top Brands & Demand Tabs)
function initTabs() {
  const groups = document.querySelectorAll("[data-vq-tabs]");
  groups.forEach((group) => {
    const tabs = Array.from(group.querySelectorAll('[role="tab"]'));
    const panels = Array.from(group.querySelectorAll('[role="tabpanel"]'));
    if (!tabs.length || !panels.length) return;

    function activate(tab) {
      const targetId = tab.getAttribute("data-vq-tab-target") || tab.getAttribute("aria-controls");
      tabs.forEach((btn) => {
        const active = btn === tab;
        btn.setAttribute("aria-selected", active ? "true" : "false");
        btn.classList.toggle("is-active", active);
        btn.tabIndex = active ? 0 : -1;
      });
      panels.forEach((panel) => {
        if (panel.id === targetId) {
          panel.removeAttribute("hidden");
        } else {
          panel.setAttribute("hidden", "");
        }
      });
    }

    tabs.forEach((tab, idx) => {
      tab.addEventListener("click", () => activate(tab));
      tab.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          const next = tabs[(idx + 1) % tabs.length];
          next.focus();
          activate(next);
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          const prev = tabs[(idx - 1 + tabs.length) % tabs.length];
          prev.focus();
          activate(prev);
        }
      });
    });
  });
}

// 3. SSR Video Showcase Dialog triggers
function initVideoModal() {
  document.querySelectorAll("[data-vq-video-open]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-vq-video-open");
      const dialog = targetId ? document.getElementById(targetId) : null;
      if (dialog && typeof dialog.showModal === "function") {
        dialog.showModal();
      }
    });
  });

  document.querySelectorAll("dialog[data-vq-video-dialog]").forEach((dialog) => {
    dialog.querySelector("[data-vq-vd-close]")?.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) dialog.close();
    });
  });
}

// 4. Flash Sale & Product/Related Shelf Carousels
function initCarousels() {
  document.querySelectorAll("[data-vq-flash-carousel]").forEach((wrap) => {
    const track = wrap.querySelector("[data-vq-flash-track]");
    const prev = wrap.querySelector("[data-vq-flash-prev]");
    const next = wrap.querySelector("[data-vq-flash-next]");
    if (!track || !prev || !next) return;
    const step = () => Math.max(220, Math.round(track.clientWidth * 0.65));
    prev.addEventListener("click", () => track.scrollBy({ left: -step(), behavior: "smooth" }));
    next.addEventListener("click", () => track.scrollBy({ left: step(), behavior: "smooth" }));
  });

  document.querySelectorAll("[data-vq-shelf-carousel]").forEach((wrap) => {
    const track = wrap.querySelector("[data-vq-shelf-track]");
    const prev = wrap.querySelector("[data-vq-shelf-prev]");
    const next = wrap.querySelector("[data-vq-shelf-next]");
    if (!track || !prev || !next) return;
    const step = () => Math.max(240, Math.round(track.clientWidth * 0.7));
    prev.addEventListener("click", () => track.scrollBy({ left: -step(), behavior: "smooth" }));
    next.addEventListener("click", () => track.scrollBy({ left: step(), behavior: "smooth" }));
  });
}

// 5. Eager-load lazy images inside closed lightbox dialogs and article content/nav
function initLightboxImages() {
  document.querySelectorAll("img[data-od-lb-img][loading='lazy'], .vq-article-card img[loading='lazy'], .od-entry-nav img[loading='lazy']").forEach((img) => {
    img.setAttribute("loading", "eager");
  });
}

// 6. Multi-group Filter + Sort + Pagination for Shop Catalog (/shop)
function matchTitleTokens(title, tokensList) {
  if (!tokensList.length) return true;
  return tokensList.some((expr) => expr.split("|").some((k) => title.includes(k.trim())));
}

function matchPriceRanges(price, rangeList) {
  if (!rangeList.length) return true;
  return rangeList.some((r) => {
    const parts = r.split("-");
    const lo = Number(parts[0] || 0);
    const hi = Number(parts[1] || 999999999);
    return price >= lo && price <= hi;
  });
}

function initShopCatalog() {
  const root = document.querySelector("[data-vq-shop-catalog]");
  if (!root) return;

  const perPage = Math.max(4, Number(root.getAttribute("data-per-page")) || 12);
  const grid = root.querySelector("[data-vq-shop-grid]");
  const cards = Array.from(root.querySelectorAll("[data-vq-shop-card]"));
  const emptyMsg = root.querySelector("[data-vq-shop-empty]");
  const pag = root.querySelector("[data-vq-shop-pag]");
  const sortSel = root.querySelector("[data-vq-shop-sort]");
  const searchInp = root.querySelector("[data-vq-filter-q]");
  const resetBtn = root.querySelector("[data-vq-filter-reset]");
  const sidebar = root.querySelector("[data-vq-shop-sidebar]");
  const fab = root.querySelector("[data-vq-shop-filter-toggle]");
  const closeBtn = root.querySelector("[data-vq-shop-filter-close]");

  const priceBoxes = Array.from(root.querySelectorAll("[data-vq-filter-price]"));
  const typeBoxes = Array.from(root.querySelectorAll("[data-vq-filter-type]"));
  const brandBoxes = Array.from(root.querySelectorAll("[data-vq-filter-brand]"));

  let currentPage = 1;

  function toggleMobileDrawer(open) {
    if (!sidebar) return;
    sidebar.classList.toggle("is-open", open);
    if (fab) fab.setAttribute("aria-expanded", open ? "true" : "false");
  }

  fab?.addEventListener("click", () => toggleMobileDrawer(!sidebar?.classList.contains("is-open")));
  closeBtn?.addEventListener("click", () => toggleMobileDrawer(false));

  function updateView(resetPage) {
    if (resetPage) currentPage = 1;

    const prices = priceBoxes.filter((b) => b.checked).map((b) => b.value);
    const types = typeBoxes.filter((b) => b.checked).map((b) => b.value);
    const brands = brandBoxes.filter((b) => b.checked).map((b) => b.value);
    const q = (searchInp?.value || "").trim().toLowerCase();
    const hasFilters = Boolean(prices.length || types.length || brands.length || q);
    if (resetBtn) resetBtn.hidden = !hasFilters;

    const sortMode = sortSel?.value || "default";
    const sorted = [...cards].sort((a, b) => {
      const pa = Number(a.getAttribute("data-price") || 0);
      const pb = Number(b.getAttribute("data-price") || 0);
      const da = Number(a.getAttribute("data-discount") || 0);
      const db = Number(b.getAttribute("data-discount") || 0);
      const ia = Number(a.getAttribute("data-idx") || 0);
      const ib = Number(b.getAttribute("data-idx") || 0);
      if (sortMode === "price_asc") return pa - pb;
      if (sortMode === "price_desc") return pb - pa;
      if (sortMode === "discount_desc") return db - da;
      return ia - ib;
    });

    sorted.forEach((c) => grid?.appendChild(c));

    const matched = sorted.filter((card) => {
      const title = card.getAttribute("data-title") || "";
      const price = Number(card.getAttribute("data-price") || 0);
      return (
        matchPriceRanges(price, prices) &&
        matchTitleTokens(title, types) &&
        matchTitleTokens(title, brands) &&
        (!q || title.includes(q))
      );
    });

    const totalPages = Math.max(1, Math.ceil(matched.length / perPage));
    if (currentPage > totalPages) currentPage = totalPages;
    const start = (currentPage - 1) * perPage;
    const end = start + perPage;

    cards.forEach((c) => {
      c.hidden = true;
    });
    matched.forEach((c, idx) => {
      c.hidden = idx < start || idx >= end;
    });

    if (emptyMsg) emptyMsg.hidden = matched.length > 0;

    if (pag) {
      pag.hidden = totalPages <= 1;
      pag.querySelectorAll("[data-vq-page]").forEach((btn) => {
        const val = btn.getAttribute("data-vq-page");
        if (val === "prev") {
          btn.disabled = currentPage <= 1;
        } else if (val === "next") {
          btn.disabled = currentPage >= totalPages;
        } else {
          const pnum = Number(val);
          btn.hidden = pnum > totalPages;
          const active = pnum === currentPage;
          btn.classList.toggle("is-active", active);
          if (active) btn.setAttribute("aria-current", "page");
          else btn.removeAttribute("aria-current");
        }
      });
    }
  }

  [...priceBoxes, ...typeBoxes, ...brandBoxes].forEach((cb) =>
    cb.addEventListener("change", () => updateView(true))
  );
  sortSel?.addEventListener("change", () => updateView(true));
  searchInp?.addEventListener("input", () => updateView(true));
  resetBtn?.addEventListener("click", () => {
    [...priceBoxes, ...typeBoxes, ...brandBoxes].forEach((cb) => {
      cb.checked = false;
    });
    if (searchInp) searchInp.value = "";
    if (sortSel) sortSel.value = "default";
    updateView(true);
  });

  pag?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-vq-page]");
    if (!btn) return;
    const val = btn.getAttribute("data-vq-page");
    if (val === "prev" && currentPage > 1) currentPage -= 1;
    else if (val === "next") currentPage += 1;
    else if (/^\d+$/.test(val || "")) currentPage = Number(val);
    updateView(false);
    grid?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

// 7. Enhance Core .od-commerce-taxonomy-archive (/product-category/*)
function initTaxonomyCategoryPage() {
  const archive = document.querySelector(".od-commerce-taxonomy-archive");
  if (!archive) return;

  // Relocate existing server-rendered discount badge (-XX%) beside <del> without creating strings
  archive.querySelectorAll(".od-product-card").forEach((card) => {
    const badge = card.querySelector(".od-card-badges .od-badge-sale");
    const priceRow = card.querySelector(".text-sm.font-semibold");
    if (badge && priceRow && !priceRow.contains(badge)) {
      priceRow.appendChild(badge);
    }
  });

  // Wire sort form auto-submit on <select name="sort">
  const sortSelect = archive.querySelector('[data-od-facets] select[name="sort"]');
  sortSelect?.addEventListener("change", () => {
    sortSelect.form?.submit();
  });

  // Wire left sidebar checkboxes inside category-top-chrome
  const chrome = document.querySelector("[data-vq-tax-chrome]");
  if (!chrome) return;

  const sidebar = chrome.querySelector("[data-vq-cat-sidebar]");
  const fab = chrome.querySelector("[data-vq-cat-filter-toggle]");
  const closeBtn = chrome.querySelector("[data-vq-cat-filter-close]");

  function toggleCatDrawer(open) {
    if (!sidebar) return;
    sidebar.classList.toggle("is-open", open);
    if (fab) fab.setAttribute("aria-expanded", open ? "true" : "false");
  }

  fab?.addEventListener("click", () => toggleCatDrawer(!sidebar?.classList.contains("is-open")));
  closeBtn?.addEventListener("click", () => toggleCatDrawer(false));

  const priceBoxes = Array.from(chrome.querySelectorAll("[data-vq-cat-price]"));
  const typeBoxes = Array.from(chrome.querySelectorAll("[data-vq-cat-type]"));
  const brandBoxes = Array.from(chrome.querySelectorAll("[data-vq-cat-brand]"));
  const cards = Array.from(archive.querySelectorAll(".od-product-card"));

  function filterCatCards() {
    const prices = priceBoxes.filter((b) => b.checked).map((b) => b.value);
    const types = typeBoxes.filter((b) => b.checked).map((b) => b.value);
    const brands = brandBoxes.filter((b) => b.checked).map((b) => b.value);

    cards.forEach((card) => {
      const h = card.querySelector("h2, h3");
      const title = (h?.firstElementChild?.firstChild?.nodeValue || h?.firstChild?.nodeValue || "").toLowerCase();
      const priceEl = card.querySelector(".text-sm.font-semibold");
      const rawPrice = priceEl?.firstChild?.nodeValue || "0";
      const price = Number(rawPrice.replace(/\D/g, "")) || 0;
      const ok =
        matchPriceRanges(price, prices) &&
        matchTitleTokens(title, types) &&
        matchTitleTokens(title, brands);
      card.hidden = !ok;
    });
  }

  [...priceBoxes, ...typeBoxes, ...brandBoxes].forEach((cb) =>
    cb.addEventListener("change", filterCatCards)
  );
}

// 8. Product Detail Page: Combo Total Switcher & Read-more Toggle
function initProductEnhancements() {
  document.querySelectorAll("[data-vq-combo-box]").forEach((box) => {
    const cbA = box.querySelector('[data-vq-combo-item="a"]');
    const cbB = box.querySelector('[data-vq-combo-item="b"]');
    const sums = Array.from(box.querySelectorAll("[data-vq-combo-sum]"));
    function syncSum() {
      const a = Boolean(cbA && cbA.checked);
      const b = Boolean(cbB && cbB.checked);
      const key = a && b ? "ab" : a ? "a" : b ? "b" : "none";
      sums.forEach((s) => {
        s.hidden = s.getAttribute("data-vq-combo-sum") !== key;
      });
    }
    cbA?.addEventListener("change", syncSum);
    cbB?.addEventListener("change", syncSum);
  });

  document.querySelectorAll("[data-vq-toggle-target]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-vq-toggle-target");
      const el = id ? document.getElementById(id) : null;
      if (!el) return;
      const nextHidden = !el.hidden;
      el.hidden = nextHidden;
      btn.setAttribute("aria-expanded", nextHidden ? "false" : "true");
    });
  });
}

// 9. Showroom locator province/district filtering and SSR detail panel toggle
function initShowroomLocator() {
  document.querySelectorAll("[data-vq-showroom-locator]").forEach((root) => {
    const provSel = root.querySelector("[data-vq-sr-province]");
    const distSel = root.querySelector("[data-vq-sr-district]");
    const cards = Array.from(root.querySelectorAll("[data-vq-store-item]"));
    const panels = Array.from(root.querySelectorAll("[data-vq-sr-panel]"));
    if (!provSel || !distSel || !cards.length) return;

    const distOptions = Array.from(distSel.querySelectorAll("option[data-province]"));

    function syncDistricts() {
      const p = provSel.value;
      distOptions.forEach((opt) => {
        opt.hidden = Boolean(p && opt.dataset.province !== p);
      });
      if (distSel.value) {
        const selected = distOptions.find((opt) => opt.value === distSel.value);
        if (selected && selected.hidden) distSel.value = "";
      }
    }

    function selectCard(card) {
      const idx = card.getAttribute("data-vq-store-item");
      cards.forEach((c) => {
        const active = c === card;
        c.classList.toggle("is-active", active);
        c.setAttribute("aria-pressed", active ? "true" : "false");
      });
      panels.forEach((panel) => {
        panel.hidden = panel.getAttribute("data-vq-sr-panel") !== idx;
      });
    }

    function applyFilter() {
      const p = provSel.value;
      const d = distSel.value;
      let firstVisible = null;
      cards.forEach((card) => {
        const match = (!p || card.dataset.province === p) && (!d || card.dataset.district === d);
        card.hidden = !match;
        if (match && !firstVisible) firstVisible = card;
      });
      if (firstVisible) {
        const active = cards.find((c) => c.classList.contains("is-active") && !c.hidden);
        if (!active) selectCard(firstVisible);
      }
    }

    syncDistricts();
    provSel.addEventListener("change", () => {
      syncDistricts();
      applyFilter();
    });
    distSel.addEventListener("change", applyFilter);
    cards.forEach((card) => {
      card.addEventListener("click", () => selectCard(card));
    });
  });
}

initTabs();
initVideoModal();
initCarousels();
initLightboxImages();
initShopCatalog();
initTaxonomyCategoryPage();
initProductEnhancements();
initShowroomLocator();
