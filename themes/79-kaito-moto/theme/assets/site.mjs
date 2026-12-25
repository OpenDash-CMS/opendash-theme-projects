/* Kaito Moto interactive progressive enhancements */

const initMenuSubmenus = () => {
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const openSubs = document.querySelectorAll("details.od-menu-sub[open]");
    if (openSubs.length) {
      openSubs.forEach((d) => d.removeAttribute("open"));
      event.preventDefault();
      event.stopPropagation();
    }
  });

  document.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    document.querySelectorAll("details.od-menu-sub[open]").forEach((d) => {
      if (!d.contains(target)) d.removeAttribute("open");
    });
  });
};

const initHeaderSearch = () => {
  const tools = document.querySelector(".km-header-tools");
  const triggerWrap = document.querySelector(".km-search-trigger");
  const triggerLink = triggerWrap ? triggerWrap.querySelector("a, button") : null;
  const searchBox = tools ? tools.querySelector(".od-product-search") : null;
  if (!tools || !triggerLink || !searchBox) return;

  triggerLink.setAttribute("aria-expanded", "false");
  const closeSearch = () => {
    tools.classList.remove("is-search-open");
    triggerLink.setAttribute("aria-expanded", "false");
  };

  triggerLink.addEventListener("click", (event) => {
    event.preventDefault();
    const isOpen = tools.classList.toggle("is-search-open");
    triggerLink.setAttribute("aria-expanded", isOpen ? "true" : "false");
    if (isOpen) {
      const inp = searchBox.querySelector("input");
      if (inp) inp.focus();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && tools.classList.contains("is-search-open")) {
      closeSearch();
    }
  });

  document.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (tools.classList.contains("is-search-open") && !tools.contains(target)) {
      closeSearch();
    }
  });
};

const initServiceTabs = () => {
  document.querySelectorAll("[data-km-service-tabs]").forEach((root) => {
    const tabs = Array.from(root.querySelectorAll("[data-km-svc-tab]"));
    const panels = Array.from(root.querySelectorAll("[data-km-svc-panel]"));
    if (!tabs.length || !panels.length) return;

    const activate = (idx) => {
      tabs.forEach((tab) => {
        const active = tab.getAttribute("data-km-svc-tab") === idx;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-selected", active ? "true" : "false");
      });
      panels.forEach((panel) => {
        const active = panel.getAttribute("data-km-svc-panel") === idx;
        panel.classList.toggle("is-active", active);
        if (active) {
          panel.removeAttribute("hidden");
        } else {
          panel.setAttribute("hidden", "");
        }
      });
    };

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        activate(tab.getAttribute("data-km-svc-tab") || "0");
      });
    });
  });
};

const initReviewCarousels = () => {
  document.querySelectorAll("[data-km-review-carousel]").forEach((root) => {
    const track = root.querySelector("[data-km-review-track]");
    const prev = root.querySelector("[data-km-review-prev]");
    const next = root.querySelector("[data-km-review-next]");
    if (!track || !prev || !next) return;

    const step = () => {
      const card = track.querySelector(".km-review-card");
      return card ? card.getBoundingClientRect().width + 20 : 340;
    };

    prev.addEventListener("click", () => {
      track.scrollBy({ left: -step(), behavior: "smooth" });
    });
    next.addEventListener("click", () => {
      track.scrollBy({ left: step(), behavior: "smooth" });
    });
  });
};

const eagerLightboxImages = () => {
  document.querySelectorAll('img[loading="lazy"]').forEach((img) => {
    img.loading = "eager";
    img.setAttribute("loading", "eager");
    if (img.closest("[hidden]")) {
      const src = img.currentSrc || img.getAttribute("src");
      if (src) {
        const preload = new Image();
        preload.src = src;
      }
    }
  });
};

const initStoreLocator = () => {
  document.querySelectorAll("[data-km-store-locator]").forEach((root) => {
    const select = root.querySelector("[data-km-sloc-district]");
    const query = root.querySelector("[data-km-sloc-query]");
    const cards = Array.from(root.querySelectorAll("[data-km-sloc-item]"));
    const markers = Array.from(root.querySelectorAll("[data-km-sloc-marker]"));
    const details = Array.from(root.querySelectorAll("[data-km-sloc-detail]"));
    const emptyMsg = root.querySelector("[data-km-sloc-empty]");
    if (!cards.length) return;

    const activate = (idx) => {
      cards.forEach((card) => {
        const match = card.getAttribute("data-km-sloc-item") === idx;
        card.classList.toggle("is-active", match);
        const btn = card.querySelector("[data-km-sloc-trigger]");
        if (btn) btn.setAttribute("aria-pressed", match ? "true" : "false");
      });
      markers.forEach((mk) => {
        mk.classList.toggle("is-active", mk.getAttribute("data-km-sloc-marker") === idx);
      });
      details.forEach((det) => {
        det.hidden = det.getAttribute("data-km-sloc-detail") !== idx;
      });
    };

    const filterCards = () => {
      const dist = (select ? select.value : "").trim().toLowerCase();
      const term = (query ? query.value : "").trim().toLowerCase();
      let visibleCount = 0;
      let firstVisibleIdx = null;
      cards.forEach((card) => {
        const cDist = (card.getAttribute("data-district") || "").trim().toLowerCase();
        const cSearch = (card.getAttribute("data-search") || "").toLowerCase();
        const show = (!dist || cDist === dist) && (!term || cSearch.includes(term));
        card.hidden = !show;
        const idx = card.getAttribute("data-km-sloc-item");
        const mk = markers.find((m) => m.getAttribute("data-km-sloc-marker") === idx);
        if (mk) mk.hidden = !show;
        if (show) {
          visibleCount += 1;
          if (firstVisibleIdx === null) firstVisibleIdx = idx;
        }
      });
      if (emptyMsg) emptyMsg.hidden = visibleCount > 0;
      const currentActive = cards.find((c) => c.classList.contains("is-active") && !c.hidden);
      if (!currentActive && firstVisibleIdx !== null) activate(firstVisibleIdx);
    };

    cards.forEach((card) => {
      const btn = card.querySelector("[data-km-sloc-trigger]");
      if (btn) {
        btn.addEventListener("click", () => {
          activate(card.getAttribute("data-km-sloc-item") || "0");
        });
      }
    });
    markers.forEach((mk) => {
      mk.addEventListener("click", () => {
        activate(mk.getAttribute("data-km-sloc-marker") || "0");
      });
    });
    if (select) select.addEventListener("change", filterCards);
    if (query) query.addEventListener("input", filterCards);
  });
};

const initCategoryCarousel = () => {
  document.querySelectorAll("[data-km-cat-carousel]").forEach((root) => {
    const track = root.querySelector("[data-km-cat-track]");
    const next = root.querySelector("[data-km-cat-next]");
    if (!track || !next) return;

    const step = () => {
      const card = track.querySelector(".km-cat-card");
      return card ? card.getBoundingClientRect().width + 10 : 180;
    };

    next.addEventListener("click", () => {
      if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 4) {
        track.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        track.scrollBy({ left: step(), behavior: "smooth" });
      }
    });
  });
};

const initPolicyCarousel = () => {
  document.querySelectorAll("[data-km-policy-carousel]").forEach((root) => {
    const track = root.querySelector("[data-km-policy-track]");
    const prev = root.querySelector("[data-km-policy-prev]");
    const next = root.querySelector("[data-km-policy-next]");
    if (!track || !prev || !next) return;

    const step = () => track.getBoundingClientRect().width || 300;
    prev.addEventListener("click", () => {
      track.scrollBy({ left: -step(), behavior: "smooth" });
    });
    next.addEventListener("click", () => {
      track.scrollBy({ left: step(), behavior: "smooth" });
    });
  });
};

const normalizeCardCopy = () => {
  document.querySelectorAll(".od-product-card .od-badge-sale").forEach((badge) => {
    const raw = (badge.textContent || "").trim();
    if (raw.startsWith("-")) badge.textContent = raw.slice(1).trim();
  });
  document.querySelectorAll(".od-cat-pills a span, .km-cat-card-title").forEach((el) => {
    if ((el.textContent || "").trim() === "Xe Côn tay") {
      el.textContent = "Xe côn tay";
    }
  });
  document.querySelectorAll(".od-product-card .tabular-nums, [data-od-price], [data-od-compare-at]").forEach((el) => {
    el.childNodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE && node.textContent) {
        node.textContent = node.textContent.replace(/\s+₫/g, "₫");
      } else if (node.nodeType === Node.ELEMENT_NODE && node.tagName === "DEL") {
        node.textContent = (node.textContent || "").replace(/\s+₫/g, "₫");
      }
    });
  });
};

const initShopEnhancements = () => {
  const params = new URLSearchParams(window.location.search);

  // Sync custom /shop filter form state from real URL query parameters
  document.querySelectorAll("[data-km-shop-filter-form]").forEach((form) => {
    const minVal = params.get("min_price") || "";
    const maxVal = params.get("max_price") || "";
    const catVal = params.get("category") || "";
    const saleVal = params.get("on_sale") || "";
    const stockVal = params.get("in_stock") || "";
    const hasFilter = Boolean(minVal || maxVal || catVal || saleVal || stockVal || params.get("q"));

    const minInp = form.querySelector('input[name="min_price"]');
    const maxInp = form.querySelector('input[name="max_price"]');
    if (minInp && minVal) minInp.value = minVal;
    if (maxInp && maxVal) maxInp.value = maxVal;

    if (catVal) {
      form.querySelectorAll('input[name="category"]').forEach((inp) => {
        if (inp.value === catVal) inp.checked = true;
      });
    }
    if (saleVal === "1") {
      const el = form.querySelector('input[name="on_sale"]');
      if (el) el.checked = true;
    }
    if (stockVal === "1") {
      const el = form.querySelector('input[name="in_stock"]');
      if (el) el.checked = true;
    }

    form.querySelectorAll("[data-km-price-preset]").forEach((chip) => {
      const [pMin, pMax] = (chip.getAttribute("data-km-price-preset") || "-").split("-");
      const matchMin = (pMin === "0" && !minVal) || pMin === minVal;
      const matchMax = (!pMax && !maxVal) || pMax === maxVal;
      chip.classList.toggle("is-active", matchMin && matchMax && Boolean(minVal || maxVal));
    });

    const resetBtn = form.querySelector("[data-km-filter-reset]");
    if (resetBtn) resetBtn.hidden = !hasFilter;
  });

  // Hide empty active-filters row ("Xóa bộ lọc" shown unconditionally by Core block)
  const hasRealQueryFilter = ["q", "category", "tag", "min_price", "max_price", "on_sale", "in_stock", "stars", "brand", "collection"].some(
    (k) => Boolean(params.get(k))
  );
  document.querySelectorAll('.km-shop-toolbar [data-od-active-filters]').forEach((nav) => {
    const chips = nav.querySelectorAll("span, button, .od-chip, .km-active-chip");
    if (!hasRealQueryFilter && chips.length === 0) {
      nav.classList.add("is-empty");
    }
  });

  // Sync server-rendered sort pill bar active state and preserve active filters
  document.querySelectorAll("[data-km-sort-bar]").forEach((bar) => {
    const current = params.get("sort") || "newest";
    bar.querySelectorAll("a[data-km-sort]").forEach((link) => {
      const sortVal = link.getAttribute("data-km-sort") || "newest";
      link.classList.toggle("is-active", sortVal === current);
      const nextParams = new URLSearchParams(window.location.search);
      nextParams.delete("page");
      if (sortVal && sortVal !== "newest") nextParams.set("sort", sortVal);
      else nextParams.delete("sort");
      const qs = nextParams.toString();
      link.setAttribute("href", window.location.pathname + (qs ? `?${qs}` : ""));
    });
  });

  // Mobile collapsible filter drawer (shared by /shop and /product-category/*)
  document.querySelectorAll(".km-shop-sidebar").forEach((sidebar) => {
    const scope = sidebar.closest("section, main") || document;
    const toggleBtn = scope.querySelector("[data-km-filter-toggle]");
    const closeBtn = sidebar.querySelector("[data-km-filter-close]");
    if (!toggleBtn) return;

    if (!sidebar.querySelector("[data-km-filter-toggle]")) {
      sidebar.classList.add("is-drawer-ready");
    }

    const setOpen = (open) => {
      sidebar.classList.toggle("is-drawer-open", open);
      document.body.classList.toggle("has-km-filter-open", open);
      toggleBtn.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.style.overflow = open ? "hidden" : "";
    };

    toggleBtn.addEventListener("click", () => setOpen(true));
    if (closeBtn) closeBtn.addEventListener("click", () => setOpen(false));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && sidebar.classList.contains("is-drawer-open")) {
        setOpen(false);
      }
    });
  });
};

const initMobileBottomNav = () => {
  const nav = document.querySelector("[data-km-mobile-bnav]");
  if (!nav) return;
  const path = (window.location.pathname || "/").replace(/\/+$/, "") || "/";
  let key = "";
  if (path === "/") key = "home";
  else if (path === "/shop" || path.startsWith("/product-category/") || path.startsWith("/product-tag/") || path.startsWith("/product/")) key = "shop";
  else if (path === "/cart" || path === "/checkout") key = "cart";
  else if (path === "/he-thong-cua-hang") key = "stores";
  nav.querySelectorAll("[data-km-mbnav-match]").forEach((el) => {
    const active = el.getAttribute("data-km-mbnav-match") === key;
    el.classList.toggle("is-active", active);
    if (active) el.setAttribute("aria-current", "page");
  });
};

const boot = () => {
  initMenuSubmenus();
  initHeaderSearch();
  initServiceTabs();
  initReviewCarousels();
  initCategoryCarousel();
  initPolicyCarousel();
  initStoreLocator();
  initShopEnhancements();
  initMobileBottomNav();
  normalizeCardCopy();
  window.addEventListener("load", normalizeCardCopy, { once: true });
  setTimeout(normalizeCardCopy, 400);
  eagerLightboxImages();
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot, { once: true });
} else {
  boot();
}
