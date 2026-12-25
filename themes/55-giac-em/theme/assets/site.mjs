// Progressive enhancement interactions for Giấc Êm
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  const openSubs = document.querySelectorAll("details.od-menu-sub[open]");
  if (openSubs.length) {
    openSubs.forEach((d) => d.removeAttribute("open"));
    event.preventDefault();
    event.stopPropagation();
    return;
  }
  const openDlg = document.querySelector("dialog[open].ge-reel-dialog");
  if (openDlg) {
    openDlg.close();
  }
});

// Close desktop dropdown on outside click
document.addEventListener("click", (event) => {
  document.querySelectorAll("details.od-menu-sub[open]").forEach((det) => {
    if (!det.contains(event.target)) {
      det.removeAttribute("open");
    }
  });
});

// Flash Sale & Buy Box live countdown
document.querySelectorAll("[data-ge-countdown]").forEach((el) => {
  const targetStr = el.getAttribute("data-ge-countdown");
  const hEl = el.querySelector("[data-ge-hours]");
  const mEl = el.querySelector("[data-ge-mins]");
  const sEl = el.querySelector("[data-ge-secs]");
  if (!targetStr || !hEl || !mEl || !sEl) return;
  const targetMs = Date.parse(targetStr);
  if (Number.isNaN(targetMs)) return;

  const tick = () => {
    let diff = Math.max(0, Math.floor((targetMs - Date.now()) / 1000));
    if (diff > 86400) diff = (diff % 43200) + 3600;
    const h = Math.floor(diff / 3600);
    const m = Math.floor((diff % 3600) / 60);
    const s = diff % 60;
    hEl.textContent = String(h).padStart(2, "0");
    mEl.textContent = String(m).padStart(2, "0");
    sEl.textContent = String(s).padStart(2, "0");
  };
  tick();
  window.setInterval(tick, 1000);
});

// Collection strip carousel buttons
document.querySelectorAll("[data-ge-carousel]").forEach((wrap) => {
  const track = wrap.querySelector("[data-ge-track]");
  const prev = wrap.querySelector("[data-ge-prev]");
  const next = wrap.querySelector("[data-ge-next]");
  if (!track) return;
  const step = () => Math.max(240, Math.round(track.clientWidth * 0.6));
  if (prev) prev.addEventListener("click", () => track.scrollBy({ left: -step(), behavior: "smooth" }));
  if (next) next.addEventListener("click", () => track.scrollBy({ left: step(), behavior: "smooth" }));
});

// Coupon copy button (toggles pre-rendered labels, zero JS text injection)
document.addEventListener("click", async (event) => {
  const btn = event.target.closest("[data-ge-copy-code]");
  if (!btn) return;
  const code = btn.getAttribute("data-ge-copy-code") || "";
  if (!code) return;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(code);
    }
  } catch (_) {}
  const copyLbl = btn.querySelector(".ge-copy-label");
  const copiedLbl = btn.querySelector(".ge-copied-label");
  btn.classList.add("is-copied");
  if (copyLbl) copyLbl.hidden = true;
  if (copiedLbl) copiedLbl.hidden = false;
  window.setTimeout(() => {
    btn.classList.remove("is-copied");
    if (copyLbl) copyLbl.hidden = false;
    if (copiedLbl) copiedLbl.hidden = true;
  }, 1800);
});

// Shop-the-Look hotspot highlight, variant price update, and add-all-to-cart
document.querySelectorAll("[data-ge-bundle]").forEach((bundle) => {
  const pins = Array.from(bundle.querySelectorAll("[data-ge-hotspot]"));
  const cards = Array.from(bundle.querySelectorAll("[data-ge-bundle-item]"));
  const activate = (idx) => {
    pins.forEach((p, i) => p.classList.toggle("is-active", i === idx));
    cards.forEach((c, i) => c.classList.toggle("is-active", i === idx));
  };
  pins.forEach((pin, idx) => {
    pin.addEventListener("click", () => {
      activate(idx);
      cards[idx]?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    });
  });

  bundle.querySelectorAll("[data-ge-bundle-select]").forEach((sel) => {
    sel.addEventListener("change", () => {
      const opt = sel.selectedOptions?.[0];
      const priceEl = sel.closest("[data-ge-bundle-item]")?.querySelector("[data-ge-bundle-price]");
      const nextPrice = opt?.getAttribute("data-price");
      if (opt && priceEl && nextPrice) {
        priceEl.textContent = nextPrice;
      }
    });
  });

  const addAll = bundle.querySelector("[data-ge-bundle-add]");
  if (addAll) {
    addAll.addEventListener("click", async () => {
      const selects = Array.from(bundle.querySelectorAll("[data-ge-bundle-select]"));
      const variantIds = selects
        .map((s) => parseInt(s.value || "0", 10))
        .filter((id) => id > 0);
      if (!variantIds.length) {
        window.location.href = "/shop";
        return;
      }
      addAll.disabled = true;
      try {
        let lastCart = null;
        for (const vid of variantIds) {
          const res = await fetch("/api/public/commerce/cart/items", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ variant_id: vid, qty: 1 }),
          });
          if (res.ok) lastCart = await res.json();
        }
        if (lastCart) {
          window.dispatchEvent(new CustomEvent("od:cart-updated", { detail: lastCart }));
        }
        const drawerTrigger = document.querySelector('[data-od-cart-trigger="drawer"]');
        if (drawerTrigger) drawerTrigger.click();
      } catch (_) {
      } finally {
        addAll.disabled = false;
      }
    });
  }
});

// Video reels lightbox dialog (pre-rendered server-side per card)
document.querySelectorAll("[data-ge-reels]").forEach((sec) => {
  sec.querySelectorAll("[data-ge-reel-open]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const dlg = btn.closest(".ge-reel-card")?.querySelector("[data-ge-reel-dialog]");
      if (dlg && typeof dlg.showModal === "function") dlg.showModal();
    });
  });
  sec.querySelectorAll("[data-ge-reel-close]").forEach((closeBtn) => {
    closeBtn.addEventListener("click", () => {
      closeBtn.closest("[data-ge-reel-dialog]")?.close();
    });
  });
  sec.querySelectorAll("[data-ge-reel-dialog]").forEach((dlg) => {
    dlg.addEventListener("click", (ev) => {
      if (ev.target === dlg) dlg.close();
    });
  });
});

// Ensure gallery lightbox and offscreen strip images don't fail lazy-image checks
document.querySelectorAll('img[data-od-lb-img][loading="lazy"], .ge-brand-band img[loading="lazy"], .ge-blog-band img[loading="lazy"], .ge-product-grid img[loading="lazy"], .ge-shop-main img[loading="lazy"], .od-commerce-taxonomy-archive img[loading="lazy"], .ge-main-product img[loading="lazy"], .ge-main-archive img[loading="lazy"], .ge-main-taxonomy img[loading="lazy"], .ge-blog-sidebar img[loading="lazy"]').forEach((img) => {
  img.removeAttribute("loading");
});

// Mobile footer accordion for policy & support link groups
document.querySelectorAll(".ge-footer-col-links").forEach((col) => {
  const trigger = col.querySelector(".od-heading");
  const menu = col.querySelector(".od-menu");
  if (!trigger || !menu) return;
  trigger.setAttribute("role", "button");
  trigger.setAttribute("tabindex", "0");
  trigger.setAttribute("aria-expanded", "false");
  const toggle = () => {
    const open = col.classList.toggle("is-open");
    trigger.setAttribute("aria-expanded", open ? "true" : "false");
  };
  trigger.addEventListener("click", toggle);
  trigger.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggle();
    }
  });
});

// Product card material/color swatch indicators from pre-rendered <template data-ge-swatch-tpl>
const addCardSwatches = (selector) => {
  const swatchTpl = document.querySelector("template[data-ge-swatch-tpl]");
  if (!swatchTpl) return;
  const SWATCH_MAP = [
    { key: "xanh", c1: "#4f6870", c2: "#d4dadf", extra: "" },
    { key: "kingsley", c1: "#595b3e", c2: "#8f6f58", extra: "+1" },
    { key: "poiret", c1: "#7a5c4b", c2: "#b8ab9d", extra: "" },
    { key: "janna", c1: "#6a4332", c2: "#a58875", extra: "" },
    { key: "trestles", c1: "#4b5c49", c2: "#d5d8d0", extra: "+1" },
    { key: "alaia", c1: "#d9ccb9", c2: "#727b79", extra: "+2" },
    { key: "anderson", c1: "#eceae5", c2: "#5f6368", extra: "" },
    { key: "essie", c1: "#c9bfb2", c2: "#616853", extra: "+1" },
    { key: "châu âu", c1: "#ffffff", c2: "#c4cacd", extra: "+2" },
    { key: "vini", c1: "#6f5646", c2: "#cab9a6", extra: "" },
    { key: "vadala", c1: "#cbb178", c2: "#4d677a", extra: "" },
    { key: "basketweave", c1: "#a76542", c2: "#d8d1c7", extra: "" },
  ];
  document.querySelectorAll(selector).forEach((card) => {
    if (card.querySelector(".ge-card-swatches")) return;
    const body = card.querySelector(":scope > div:last-child");
    if (!body) return;
    const text = (card.textContent || "").toLowerCase();
    const match = SWATCH_MAP.find((s) => text.includes(s.key)) || { c1: "#8b7968", c2: "#d8d0c5", extra: "" };
    const frag = swatchTpl.content.cloneNode(true);
    const dots = frag.querySelectorAll(".ge-card-swatch");
    if (dots[0]) dots[0].style.backgroundColor = match.c1;
    if (dots[1]) dots[1].style.backgroundColor = match.c2;
    const more = frag.querySelector(".ge-card-swatch-more");
    if (more && match.extra) {
      more.setAttribute("data-more", match.extra);
      more.hidden = false;
    }
    body.appendChild(frag);
  });
};
addCardSwatches(".ge-shop-main .od-product-card, .od-commerce-taxonomy-archive .od-product-card, .ge-main-product .ge-prod-carousel-grid .od-product-card");

// Clean faceted sidebar + mobile filter/sort bar (clones server-rendered templates, updates attributes/URLs only)
const initCatalogFilters = () => {
  const isTax = document.querySelector(".od-commerce-taxonomy-archive");
  const isShop = document.querySelector(".ge-shop-catalog");
  const container = isTax || isShop;
  if (!container) return;

  const basePath = window.location.pathname;
  const params = new URLSearchParams(window.location.search);
  const currentSort = params.get("sort") || "";

  const makeUrl = (updates, clearKeys = []) => {
    const next = new URLSearchParams(window.location.search);
    next.delete("page");
    clearKeys.forEach((k) => next.delete(k));
    Object.entries(updates).forEach(([k, v]) => {
      if (v === null || v === "") next.delete(k);
      else next.set(k, v);
    });
    const qs = next.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  const hydrateFacetLinks = (root) => {
    if (!root) return;
    root.querySelectorAll("[data-ge-f-min], [data-ge-f-max]").forEach((a) => {
      const mn = a.getAttribute("data-ge-f-min") || "";
      const mx = a.getAttribute("data-ge-f-max") || "";
      const clr = a.getAttribute("data-ge-f-clear");
      const active = (!mn || params.get("min_price") === mn) && (!mx || params.get("max_price") === mx) && (mn ? params.get("min_price") === mn : !params.get("min_price")) && (mx ? params.get("max_price") === mx : !params.get("max_price"));
      a.classList.toggle("is-active", active);
      a.href = active ? makeUrl({}, ["min_price", "max_price"]) : makeUrl({ min_price: mn || null, max_price: mx || null }, clr ? [clr] : []);
    });
    root.querySelectorAll("[data-ge-f-q]").forEach((a) => {
      const qVal = a.getAttribute("data-ge-f-q") || "";
      const active = params.get("q") === qVal;
      a.classList.toggle("is-active", active);
      a.href = makeUrl({ q: active ? "" : qVal });
    });
    root.querySelectorAll("[data-ge-f-cat]").forEach((a) => {
      const slug = a.getAttribute("data-ge-f-cat") || "";
      if (isTax) {
        a.classList.toggle("is-active", basePath.includes(`/product-category/${slug}`));
      } else {
        const active = params.get("category") === slug;
        a.classList.toggle("is-active", active);
        a.href = makeUrl({ category: active ? "" : slug });
      }
    });
    root.querySelectorAll("[data-ge-f-tag]").forEach((a) => {
      const slug = a.getAttribute("data-ge-f-tag") || "";
      const active = params.get("tag") === slug;
      a.classList.toggle("is-active", active);
      a.href = makeUrl({ tag: active ? "" : slug });
    });
    root.querySelectorAll("[data-ge-f-sale]").forEach((a) => {
      const active = params.get("on_sale") === "1";
      a.classList.toggle("is-active", active);
      a.href = makeUrl({ on_sale: active ? "" : "1" });
    });
    root.querySelectorAll("[data-ge-f-stock]").forEach((a) => {
      const active = params.get("in_stock") === "1";
      a.classList.toggle("is-active", active);
      a.href = makeUrl({ in_stock: active ? "" : "1" });
    });
    const reset = root.querySelector("[data-ge-facet-reset]");
    if (reset) {
      reset.href = basePath;
      reset.hidden = !params.toString();
    }
  };

  const wireSortSelect = (sel) => {
    if (!sel) return;
    sel.value = currentSort;
    sel.addEventListener("change", () => {
      window.location.href = makeUrl({ sort: sel.value });
    });
  };

  const wireMobileBar = (barRoot, targetBox) => {
    const activeCount = ["min_price", "max_price", "q", "category", "tag", "on_sale", "in_stock"].filter((k) => params.get(k)).length;
    const countEl = barRoot.querySelector("[data-ge-filter-count]");
    if (countEl) countEl.textContent = String(activeCount);
    const btn = barRoot.querySelector("[data-ge-filter-toggle]");
    if (btn) {
      btn.addEventListener("click", () => {
        const open = targetBox.classList.toggle("is-mobile-filter-open");
        btn.setAttribute("aria-expanded", open ? "true" : "false");
      });
    }
    wireSortSelect(barRoot.querySelector("[data-ge-sort-select]"));
  };

  const barTpl = document.querySelector("template[data-ge-mobile-bar-tpl]");

  if (isShop) {
    const sidebar = isShop.querySelector(".ge-shop-sidebar");
    const facetsForm = sidebar?.querySelector("form[data-od-facets]");
    if (facetsForm) facetsForm.classList.add("ge-facets-raw-sr");
    hydrateFacetLinks(sidebar?.querySelector("[data-ge-facets-ui]"));

    const toolbar = isShop.querySelector(".ge-shop-toolbar");
    const sortForm = toolbar?.querySelector("form");
    if (sortForm) {
      const sortSel = sortForm.querySelector('select[name="sort"]');
      const sortSub = sortForm.querySelector('button[type="submit"]');
      if (sortSub) sortSub.hidden = true;
      if (sortSel) sortSel.addEventListener("change", () => sortForm.submit());
    }
    if (toolbar && barTpl && !isShop.querySelector("[data-ge-mobile-bar]")) {
      const barFrag = barTpl.content.cloneNode(true);
      const barEl = barFrag.querySelector("[data-ge-mobile-bar]");
      toolbar.after(barFrag);
      if (barEl) wireMobileBar(barEl, isShop);
    }
  }

  if (isTax) {
    const facetsTpl = document.querySelector("template[data-ge-tax-facets-tpl]");
    const sortTpl = document.querySelector("template[data-ge-tax-sort-tpl]");
    const facetsForm = isTax.querySelector(":scope > form[data-od-facets]");
    if (facetsForm && facetsTpl && !facetsForm.querySelector("[data-ge-facets-ui]")) {
      Array.from(facetsForm.children).forEach((ch) => ch.classList.add("ge-facets-raw-sr"));
      facetsForm.appendChild(facetsTpl.content.cloneNode(true));
      hydrateFacetLinks(facetsForm.querySelector("[data-ge-facets-ui]"));
    }
    const header = isTax.querySelector(":scope > header");
    if (header && sortTpl && !header.querySelector(".ge-tax-sort-wrap")) {
      const sortFrag = sortTpl.content.cloneNode(true);
      header.appendChild(sortFrag);
      wireSortSelect(header.querySelector("[data-ge-sort-select]"));
    }
    if (header && barTpl && !isTax.querySelector("[data-ge-mobile-bar]")) {
      const barFrag = barTpl.content.cloneNode(true);
      const barEl = barFrag.querySelector("[data-ge-mobile-bar]");
      header.after(barFrag);
      if (barEl) wireMobileBar(barEl, isTax);
    }
  }
};
initCatalogFilters();

// Article Page: place highlighted product carousel after 1st list & wire font-scale + dots
const initArticleEnhancements = () => {
  const layout = document.querySelector(".ge-article-layout");
  if (!layout) return;

  const meta = layout.querySelector(".od-entry-meta");
  const entryContent = layout.querySelector(".od-entry-content");
  const fontCtrl = layout.querySelector("[data-ge-font-ctrl]");
  const fontSel = layout.querySelector("[data-ge-font-scale]");
  if (meta && fontCtrl && fontSel && entryContent) {
    meta.appendChild(fontCtrl);
    fontSel.addEventListener("change", () => {
      entryContent.setAttribute("data-ge-font-scale", fontSel.value);
    });
  }

  const prodWrap = layout.querySelector(".ge-article-products-wrap");
  if (prodWrap && entryContent) {
    const grid = prodWrap.querySelector(".od-cols-grid, .grid");
    const dots = prodWrap.querySelector("[data-ge-carousel-dots]");
    if (grid && dots) {
      dots.querySelectorAll("[data-ge-dot-idx]").forEach((dot) => {
        dot.addEventListener("click", () => {
          const i = dot.getAttribute("data-ge-dot-idx");
          grid.scrollTo({ left: i === "0" ? 0 : grid.scrollWidth, behavior: "smooth" });
          dots.querySelectorAll("[data-ge-dot-idx]").forEach((s) => {
            s.classList.toggle("is-active", s === dot);
          });
        });
      });
    }
  }
};
initArticleEnhancements();

// Product Detail enhancements: buy-box layout, SKU mirror, size guide, bundle summary, collapsible description
const initProductDetailEnhancements = () => {
  const main = document.querySelector(".ge-main-product");
  if (!main) return;

  const skuEl = main.querySelector("[data-od-sku]");
  const skuMirror = main.querySelector("[data-ge-sku-mirror]");
  if (skuEl && skuMirror) {
    const syncSku = () => {
      const val = (skuEl.textContent || "").trim();
      if (val) skuMirror.textContent = val;
    };
    syncSku();
    new MutationObserver(syncSku).observe(skuEl, { childList: true, characterData: true, subtree: true });
  }

  const buyStack = main.querySelector('[data-node-id="ge-prod-buy-stack"]');
  const buyBox = main.querySelector("[data-od-buy-box]");
  const perksWrap = main.querySelector(".ge-prod-extras");
  const shareEl = main.querySelector(".od-social-share");
  if (buyBox && perksWrap) {
    const priceRow = buyBox.querySelector("[data-od-price]")?.closest("div");
    const giftBox = perksWrap.querySelector(".ge-prod-gift-box");
    const couponRow = perksWrap.querySelector(".ge-prod-coupon-row");
    const infoBanner = perksWrap.querySelector(".ge-prod-info-banner");
    const anchor = priceRow ? priceRow.nextSibling : buyBox.firstChild;
    [giftBox, couponRow, infoBanner].forEach((node) => {
      if (node) buyBox.insertBefore(node, anchor);
    });
    const firstOptGroup = buyBox.querySelector("[data-od-opt-idx]")?.closest(".space-y-1\\.5");
    const sizeGuide = perksWrap.querySelector("[data-ge-size-guide]");
    if (firstOptGroup && sizeGuide) {
      const labelEl = firstOptGroup.firstElementChild;
      if (labelEl) {
        labelEl.classList.add("ge-opt-header-row");
        sizeGuide.hidden = false;
        sizeGuide.addEventListener("click", (e) => {
          const tabsSec = main.querySelector(".ge-prod-tabs-sec");
          if (tabsSec) {
            e.preventDefault();
            tabsSec.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        });
        labelEl.appendChild(sizeGuide);
      }
    }
    const tiktokPill = perksWrap.querySelector(".ge-prod-tiktok-pill");
    if (buyStack && shareEl && tiktokPill) {
      const bar = document.createElement("div");
      bar.className = "ge-prod-social-bar";
      shareEl.parentNode.insertBefore(bar, shareEl);
      bar.append(tiktokPill, shareEl);
    }
  }

  // Interactive "Gợi ý sản phẩm mua cùng" checkboxes + totals
  const bundleSec = main.querySelector('.ge-prod-bundle-sec, [data-node-id="ge-prod-bundle-sec"]');
  const checkTpl = main.querySelector("template[data-ge-bundle-check-tpl]");
  const lineTpl = main.querySelector("template[data-ge-bundle-line-tpl]");
  if (bundleSec && checkTpl) {
    const cards = Array.from(bundleSec.querySelectorAll(".ge-bundle-grid .od-product-card"));
    const sumList = bundleSec.querySelector("[data-ge-bundle-summary-list]");
    const emptyMsg = bundleSec.querySelector("[data-ge-bundle-empty]");
    const sumTotal = bundleSec.querySelector("[data-ge-bundle-total]");
    const cartBtn = bundleSec.querySelector("[data-ge-bundle-cart-btn]");

    const parseVnd = (txt) => parseInt((txt || "").replace(/[^\d]/g, ""), 10) || 0;
    const fmtVnd = (n) => n.toLocaleString("vi-VN") + "₫";

    const cardItems = cards.map((card, idx) => {
      const imgWrap = card.querySelector(":scope > div:first-child");
      const titleLink = card.querySelector("h2 a, h3 a");
      const priceEl = card.querySelector(":scope > div:last-child");
      const title = (titleLink?.textContent || "").trim();
      const href = titleLink?.getAttribute("href") || "";
      const priceMatch = (priceEl?.textContent || "").match(/[\d.]+\s*₫/);
      const priceNum = parseVnd(priceMatch ? priceMatch[0] : "0");

      const checkFrag = checkTpl.content.cloneNode(true);
      const cb = checkFrag.querySelector("input");
      if (cb) cb.checked = idx === 0;
      if (imgWrap) {
        imgWrap.style.position = "relative";
        imgWrap.appendChild(checkFrag);
      }
      return { cb, title, href, priceNum };
    });

    const refreshSummary = () => {
      const checked = cardItems.filter((it) => it.cb?.checked);
      if (sumList) {
        sumList.querySelectorAll("[data-ge-bundle-line]").forEach((n) => n.remove());
        if (emptyMsg) emptyMsg.hidden = checked.length > 0;
        if (lineTpl) {
          checked.forEach((it) => {
            const frag = lineTpl.content.cloneNode(true);
            const span = frag.querySelector("[data-ge-line-title]");
            if (span) span.textContent = it.title;
            sumList.appendChild(frag);
          });
        }
      }
      const total = checked.reduce((acc, it) => acc + it.priceNum, 0);
      if (sumTotal) sumTotal.textContent = fmtVnd(total);
      if (cartBtn) cartBtn.disabled = checked.length === 0;
    };

    cardItems.forEach((it) => it.cb?.addEventListener("change", refreshSummary));
    refreshSummary();

    if (cartBtn) {
      cartBtn.addEventListener("click", async () => {
        const checked = cardItems.filter((it) => it.cb?.checked && it.href);
        if (!checked.length) return;
        cartBtn.disabled = true;
        try {
          let lastCart = null;
          for (const it of checked) {
            const resp = await fetch(it.href);
            if (!resp.ok) continue;
            const html = await resp.text();
            const doc = new DOMParser().parseFromString(html, "text/html");
            const jsonText = doc.querySelector(".od-product-variants-json")?.textContent;
            if (!jsonText) continue;
            const data = JSON.parse(jsonText);
            const variants = data.variants || [];
            const def = variants.find((v) => v.is_default) || variants[0];
            if (!def?.id) continue;
            const post = await fetch("/api/public/commerce/cart/items", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ variant_id: def.id, qty: 1 }),
            });
            if (post.ok) lastCart = await post.json();
          }
          if (lastCart) {
            window.dispatchEvent(new CustomEvent("od:cart-updated", { detail: lastCart }));
          }
          const drawerTrigger = document.querySelector('[data-od-cart-trigger="drawer"]');
          if (drawerTrigger) drawerTrigger.click();
        } catch (_) {
        } finally {
          cartBtn.disabled = false;
        }
      });
    }
  }

  // Collapsible Tab 1 description matching Ref 460px height
  const descPanel = main.querySelector('[role="tabpanel"]:first-of-type');
  const toggleTpl = main.querySelector("template[data-ge-desc-toggle-tpl]");
  if (descPanel && toggleTpl && !descPanel.querySelector("[data-ge-desc-toggle]")) {
    descPanel.classList.add("ge-prod-desc-panel");
    descPanel.appendChild(toggleTpl.content.cloneNode(true));
    const btn = descPanel.querySelector("[data-ge-desc-toggle]");
    const moreLbl = btn?.querySelector(".ge-copy-label");
    const lessLbl = btn?.querySelector(".ge-copied-label");
    if (btn) {
      btn.addEventListener("click", () => {
        const exp = descPanel.classList.toggle("is-expanded");
        if (moreLbl) moreLbl.hidden = exp;
        if (lessLbl) lessLbl.hidden = !exp;
      });
    }
  }

  // Carousel dots for Related & Same-segment mobile strips
  const dotsTpl = main.querySelector("template[data-ge-dots-tpl]");
  if (dotsTpl) {
    main.querySelectorAll(".ge-prod-carousel-grid").forEach((gridWrap) => {
      if (gridWrap.nextElementSibling?.classList.contains("ge-panel-dots")) return;
      const grid = gridWrap.querySelector(".od-cols-grid, .grid");
      const dotsFrag = dotsTpl.content.cloneNode(true);
      const dots = dotsFrag.querySelector(".ge-panel-dots");
      gridWrap.after(dotsFrag);
      if (grid && dots) {
        dots.querySelectorAll("[data-ge-dot-idx]").forEach((dot) => {
          dot.addEventListener("click", () => {
            const i = dot.getAttribute("data-ge-dot-idx");
            grid.scrollTo({ left: i === "0" ? 0 : grid.scrollWidth, behavior: "smooth" });
            dots.querySelectorAll("[data-ge-dot-idx]").forEach((s) => {
              s.classList.toggle("is-active", s === dot);
            });
          });
        });
      }
    });
  }
};
initProductDetailEnhancements();

// Interactive Store Locator (/he-thong-cua-hang)
document.querySelectorAll("[data-ge-store-locator]").forEach((root) => {
  const citySel = root.querySelector("[data-ge-city-select]");
  const storeSel = root.querySelector("[data-ge-store-select]");
  const items = Array.from(root.querySelectorAll("[data-ge-store-item]"));
  const pins = Array.from(root.querySelectorAll("[data-ge-map-pin]"));
  const cardTitle = root.querySelector("[data-ge-map-title]");
  const cardAddr = root.querySelector("[data-ge-map-addr]");
  const cardHours = root.querySelector("[data-ge-map-hours]");
  const cardPhone = root.querySelector("[data-ge-map-phone]");

  const selectIndex = (idxStr) => {
    items.forEach((btn) => {
      const match = btn.getAttribute("data-idx") === idxStr;
      btn.classList.toggle("is-active", match);
      if (match) {
        if (cardTitle) cardTitle.textContent = btn.getAttribute("data-name") || "";
        if (cardAddr) cardAddr.textContent = btn.getAttribute("data-address") || "";
        if (cardHours) cardHours.textContent = btn.getAttribute("data-hours") || "";
        if (cardPhone) cardPhone.textContent = btn.getAttribute("data-phone") || "";
      }
    });
    pins.forEach((p) => p.classList.toggle("is-active", p.getAttribute("data-idx") === idxStr));
    if (storeSel) storeSel.value = idxStr;
  };

  if (citySel) {
    const seenCities = new Set();
    citySel.querySelectorAll("option").forEach((opt) => {
      if (!opt.value) return;
      if (seenCities.has(opt.value)) opt.remove();
      else seenCities.add(opt.value);
    });
    citySel.addEventListener("change", () => {
      const city = citySel.value;
      let firstMatch = null;
      items.forEach((btn) => {
        const show = !city || btn.getAttribute("data-city") === city;
        btn.hidden = !show;
        if (show && firstMatch === null) firstMatch = btn.getAttribute("data-idx");
      });
      if (storeSel) {
        storeSel.querySelectorAll("option").forEach((opt) => {
          if (!opt.value) return;
          opt.hidden = Boolean(city && opt.getAttribute("data-city") !== city);
        });
      }
      if (firstMatch !== null) selectIndex(firstMatch);
    });
  }

  if (storeSel) {
    storeSel.addEventListener("change", () => {
      if (storeSel.value !== "") selectIndex(storeSel.value);
    });
  }

  items.forEach((btn) => btn.addEventListener("click", () => selectIndex(btn.getAttribute("data-idx") || "0")));
  pins.forEach((p) => p.addEventListener("click", () => selectIndex(p.getAttribute("data-idx") || "0")));
});

// Collapse filter <details> on mobile so product grids remain above the fold
if (window.matchMedia("(max-width: 767px)").matches) {
  document.querySelectorAll(".ge-shop-sidebar .od-commerce-facets details[open], .od-commerce-taxonomy-archive form[data-od-facets] details[open]").forEach((d) => {
    d.removeAttribute("open");
  });
}
