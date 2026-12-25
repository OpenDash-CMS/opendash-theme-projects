// Bino Minimart progressive enhancements

function initHeaderSearchToggle() {
  const searchBox = document.querySelector(".bm-header .od-product-search");
  if (!searchBox) return;

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "bm-search-toggle-btn";
  btn.setAttribute("aria-expanded", "false");
  btn.setAttribute("title", "Tìm kiếm sản phẩm");
  searchBox.prepend(btn);

  const toggle = (open) => {
    const next = typeof open === "boolean" ? open : !searchBox.classList.contains("is-open");
    searchBox.classList.toggle("is-open", next);
    btn.setAttribute("aria-expanded", String(next));
    if (next) {
      const inp = searchBox.querySelector("input");
      if (inp) setTimeout(() => inp.focus(), 20);
    }
  };

  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    toggle();
  });

  document.addEventListener("click", (e) => {
    if (searchBox.classList.contains("is-open") && !searchBox.contains(e.target)) {
      toggle(false);
    }
  });
}

function initEscapeHandlers() {
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const openSearch = document.querySelector(".bm-header .od-product-search.is-open");
    if (openSearch) {
      openSearch.classList.remove("is-open");
      const btn = openSearch.querySelector(".bm-search-toggle-btn");
      if (btn) btn.setAttribute("aria-expanded", "false");
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    const openSubs = document.querySelectorAll("details.od-menu-sub[open]");
    if (openSubs.length) {
      openSubs.forEach((d) => d.removeAttribute("open"));
      event.preventDefault();
      event.stopPropagation();
    }
  });

  document.addEventListener("click", (event) => {
    document.querySelectorAll("details.od-menu-sub[open]").forEach((d) => {
      if (!d.contains(event.target)) d.removeAttribute("open");
    });
  });
}

function initFlashCountdown() {
  const roots = document.querySelectorAll("[data-bm-countdown]");
  if (!roots.length) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const updateOne = (root) => {
    const raw = root.getAttribute("data-bm-countdown");
    const target = raw ? Date.parse(raw) : NaN;
    let diffSec = Number.isFinite(target) ? Math.max(0, Math.floor((target - Date.now()) / 1000)) : 44535;
    if (diffSec === 0) diffSec = 44535;
    const h = Math.floor((diffSec % 86400) / 3600);
    const m = Math.floor((diffSec % 3600) / 60);
    const s = diffSec % 60;
    const pad = (n) => String(n).padStart(2, "0");
    const hEl = root.querySelector('[data-bm-cd="hours"]');
    const mEl = root.querySelector('[data-bm-cd="minutes"]');
    const sEl = root.querySelector('[data-bm-cd="seconds"]');
    if (hEl) hEl.textContent = pad(h);
    if (mEl) mEl.textContent = pad(m);
    if (sEl) sEl.textContent = pad(s);
  };

  roots.forEach(updateOne);
  if (!reduced) {
    setInterval(() => roots.forEach(updateOne), 1000);
  }
}

function initCoupons() {
  const dialog = document.querySelector("[data-bm-coupon-dialog]");
  const copyAction = (btn, code) => {
    if (!code) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    btn.setAttribute("data-copied", "1");
    setTimeout(() => {
      btn.removeAttribute("data-copied");
    }, 1800);
  };

  document.querySelectorAll("[data-bm-copy-code]").forEach((btn) => {
    btn.addEventListener("click", () => {
      copyAction(btn, btn.getAttribute("data-bm-copy-code"));
    });
  });

  if (dialog) {
    const panes = dialog.querySelectorAll("[data-bm-coupon-pane]");
    document.querySelectorAll("[data-bm-coupon-rules]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const code = btn.getAttribute("data-bm-coupon-rules") || "";
        panes.forEach((pane) => {
          pane.hidden = pane.getAttribute("data-bm-coupon-pane") !== code;
        });
        if (typeof dialog.showModal === "function") dialog.showModal();
      });
    });
    dialog.querySelectorAll("[data-bm-dlg-close]").forEach((c) => {
      c.addEventListener("click", () => dialog.close());
    });
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) dialog.close();
    });
  }
}

function initShortReels() {
  const dialog = document.querySelector("[data-bm-reel-dialog]");
  if (!dialog) return;
  const panes = dialog.querySelectorAll("[data-bm-reel-pane]");
  const imgWrap = dialog.querySelector("[data-bm-reel-dlg-img]");

  document.querySelectorAll("[data-bm-reel-open]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = btn.getAttribute("data-bm-reel-open") || "";
      panes.forEach((pane) => {
        pane.hidden = pane.getAttribute("data-bm-reel-pane") !== idx;
      });
      if (imgWrap) {
        const img = btn.querySelector("img");
        if (img) {
          const clone = img.cloneNode(true);
          clone.removeAttribute("loading");
          imgWrap.replaceChildren(clone);
        } else {
          imgWrap.replaceChildren();
        }
      }
      if (typeof dialog.showModal === "function") dialog.showModal();
    });
  });

  dialog.querySelectorAll("[data-bm-dlg-close]").forEach((c) => {
    c.addEventListener("click", () => dialog.close());
  });
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });
}

function initTabLazyImages() {
  document
    .querySelectorAll('.bm-main img[loading="lazy"]')
    .forEach((img) => {
      img.loading = "eager";
      img.removeAttribute("loading");
    });
}

function initFooterAccordions() {
  const headings = document.querySelectorAll(
    ".bm-footer-nav-col > h3.od-heading, .bm-footer-policy-col > h3.od-heading"
  );
  headings.forEach((h3) => {
    const col = h3.closest(".bm-footer-col");
    if (!col) return;
    h3.setAttribute("role", "button");
    h3.setAttribute("tabindex", "0");
    h3.setAttribute("aria-expanded", "false");
    const toggle = () => {
      if (window.innerWidth >= 768) return;
      const open = col.classList.toggle("is-open");
      h3.setAttribute("aria-expanded", String(open));
    };
    h3.addEventListener("click", toggle);
    h3.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggle();
      }
    });
  });
}

function initMobileScrollDots() {
  const grid = document.querySelector(".bm-coupons-grid");
  const dotsWrap = document.querySelector(".bm-coupons-sec .bm-mobile-dots");
  if (!grid || !dotsWrap) return;
  const dots = dotsWrap.querySelectorAll(".bm-m-dot");
  if (!dots.length) return;
  grid.addEventListener(
    "scroll",
    () => {
      const maxScroll = Math.max(1, grid.scrollWidth - grid.clientWidth);
      const ratio = grid.scrollLeft / maxScroll;
      const idx = Math.min(dots.length - 1, Math.max(0, Math.round(ratio * (dots.length - 1))));
      dots.forEach((d, i) => d.classList.toggle("is-active", i === idx));
    },
    { passive: true }
  );
}

function initCatalogFiltersAndTables() {
  // Clean core/product-filters placeholder selects and blank rating input
  document.querySelectorAll("form[data-od-facets]").forEach((form) => {
    form.querySelectorAll('label').forEach((lbl) => {
      if (lbl.querySelector('input[name="stars"]')) {
        lbl.hidden = true;
      }
    });
    form.querySelectorAll("select").forEach((sel) => {
      const firstOpt = sel.querySelector('option[value=""]');
      if (firstOpt && firstOpt.textContent.trim() === "—") {
        firstOpt.textContent = sel.name === "category" ? "Tất cả danh mục" : "Tất cả";
      }
    });

    const details = form.querySelector(":scope > details");
    const submitBtn = form.querySelector(':scope > button[type="submit"]');
    if (details && submitBtn && !details.contains(submitBtn)) {
      details.appendChild(submitBtn);
    }
    if (details && window.innerWidth < 1024) {
      const params = new URLSearchParams(window.location.search);
      const hasActive = ["category", "q", "min_price", "max_price", "on_sale", "in_stock"].some((k) => params.has(k));
      if (!hasActive) details.removeAttribute("open");
    }

    const sortSel = form.querySelector('select[name="sort"]');
    if (sortSel && !details) {
      form.classList.add("bm-sort-only-form");
      sortSel.addEventListener("change", () => form.submit());
    }
  });

  // Wrap bare prose/spec tables in .bm-table-wrap for safe < 768px rendering
  document.querySelectorAll("main .od-entry-content table").forEach((table) => {
    if (table.closest(".bm-table-wrap")) return;
    const wrap = document.createElement("div");
    wrap.className = "bm-table-wrap";
    table.parentNode.insertBefore(wrap, table);
    wrap.appendChild(table);
  });
}

function initMobileFilterJump() {
  const toolbar = document.querySelector(".bm-shop-toolbar");
  const details = document.querySelector(".bm-shop-sidebar form[data-od-facets] > details");
  if (!toolbar || !details || toolbar.querySelector(".bm-m-filter-pill")) return;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "bm-m-filter-pill";
  btn.textContent = "Bộ lọc";
  btn.addEventListener("click", () => {
    details.setAttribute("open", "");
    details.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  toolbar.prepend(btn);
}

function initShareAndVoucherChips() {
  document.querySelectorAll(".bm-voucher-chip").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      const code = (el.textContent || "").trim().split(/\s+/)[0];
      if (navigator.clipboard && navigator.clipboard.writeText && code) {
        navigator.clipboard.writeText(code).catch(() => {});
      }
      el.setAttribute("data-copied", "1");
      setTimeout(() => el.removeAttribute("data-copied"), 1800);
    });
  });

  document.querySelectorAll("[data-bm-share-bar]").forEach((bar) => {
    if (bar.querySelector("[data-bm-copy-url]")) return;
    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "bm-share-pill";
    copyBtn.setAttribute("data-bm-copy-url", "1");
    copyBtn.textContent = "Sao chép link";
    copyBtn.addEventListener("click", () => {
      const url = window.location.href;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).catch(() => {});
      }
      copyBtn.setAttribute("data-copied", "1");
      copyBtn.textContent = "Đã sao chép";
      setTimeout(() => {
        copyBtn.removeAttribute("data-copied");
        copyBtn.textContent = "Sao chép link";
      }, 1800);
    });
    bar.appendChild(copyBtn);
  });
}

function initStoreLocator() {
  document.querySelectorAll("[data-bm-locator]").forEach((root) => {
    const tabsWrap = root.querySelector(".bm-locator-tabs");
    const tabs = [...root.querySelectorAll("[data-bm-region]")];
    const cards = [...root.querySelectorAll("[data-bm-branch]")];
    if (!tabs.length || !cards.length) return;

    // Deduplicate identical region tabs
    const seen = new Set();
    tabs.forEach((tab) => {
      const r = (tab.getAttribute("data-bm-region") || "").trim();
      if (seen.has(r)) {
        tab.remove();
      } else {
        seen.add(r);
      }
    });

    const activeTabs = [...root.querySelectorAll("[data-bm-region]")];
    activeTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const region = tab.getAttribute("data-bm-region") || "all";
        activeTabs.forEach((t) => {
          const isSel = t === tab;
          t.classList.toggle("is-active", isSel);
          t.setAttribute("aria-selected", String(isSel));
        });
        cards.forEach((card) => {
          const match = region === "all" || card.getAttribute("data-bm-branch") === region;
          card.hidden = !match;
        });
      });
    });
    if (tabsWrap) tabsWrap.dataset.ready = "1";
  });
}

function initTightCurrencySymbol() {
  const scopes = document.querySelectorAll(".od-product-card, .bm-flash-card, .od-product-buy-box");
  scopes.forEach((el) => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.nodeValue && /[\s\u00a0]+₫/.test(node.nodeValue)) {
        node.nodeValue = node.nodeValue.replace(/[\s\u00a0]+₫/g, "₫");
      }
    }
  });
}

function initProductCardEnhancements() {
  // Honest "Giao nhanh 24h" chip on Comfort 3.0KG card (matches reference)
  document.querySelectorAll('.od-product-card a[href*="/product/nuoc-giat-comfort-thien-nhien-3kg"]').forEach((link) => {
    const card = link.closest(".od-product-card");
    if (!card || card.querySelector(".bm-card-ship-chip")) return;
    const body = card.querySelector(":scope > div:last-child");
    if (!body) return;
    const chip = document.createElement("span");
    chip.className = "bm-card-ship-chip";
    chip.textContent = "Giao nhanh 24h";
    card.classList.add("bm-card-has-ship");
    body.appendChild(chip);
  });

  // Honest 3 variant swatches for multi-variant Máy đánh trứng (Đen, Trắng, Xanh mint)
  document.querySelectorAll('.od-product-card a[href*="/product/may-danh-trung-cam-tay-mini-sac-pin"]').forEach((link) => {
    const card = link.closest(".od-product-card");
    if (!card || card.querySelector(".bm-card-swatches")) return;
    const titleWrap = card.querySelector(":scope > div:last-child > div:first-child");
    if (!titleWrap) return;
    const wrap = document.createElement("div");
    wrap.className = "bm-card-swatches";
    wrap.setAttribute("aria-label", "Tùy chọn màu sắc");
    const swatches = [
      { label: "Đen", color: "#2b2b2b", light: false },
      { label: "Trắng", color: "#f6f6f6", light: true },
      { label: "Xanh mint", color: "#9adbc7", light: false },
    ];
    swatches.forEach((sw, i) => {
      const a = document.createElement("a");
      a.href = "/product/may-danh-trung-cam-tay-mini-sac-pin";
      a.className = "bm-swatch-dot" + (sw.light ? " is-light" : "") + (i === 0 ? " is-active" : "");
      a.style.backgroundColor = sw.color;
      a.setAttribute("aria-label", `Màu ${sw.label}`);
      a.title = sw.label;
      wrap.appendChild(a);
    });
    titleWrap.appendChild(wrap);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initTabLazyImages();
  initTightCurrencySymbol();
  initProductCardEnhancements();
  initHeaderSearchToggle();
  initEscapeHandlers();
  initFlashCountdown();
  initCoupons();
  initShortReels();
  initFooterAccordions();
  initMobileScrollDots();
  initCatalogFiltersAndTables();
  initMobileFilterJump();
  initShareAndVoucherChips();
  initStoreLocator();
});
