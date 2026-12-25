// Progressive enhancements for Trang Mở (zero external dependencies)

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
    if (!d.contains(target)) {
      d.removeAttribute("open");
    }
  });
});

// Eager-load gallery lightbox img if present so naturalWidth is ready
document.querySelectorAll("img[data-od-lb-img][loading='lazy']").forEach((img) => {
  img.setAttribute("loading", "eager");
});

// Read-sample modal dialog (Đọc thử tự viết)
document.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const openBtn = target.closest("[data-tm-open-sample]");
  if (openBtn) {
    const id = openBtn.getAttribute("data-tm-open-sample");
    const dlg = id ? document.getElementById(id) : null;
    if (dlg instanceof HTMLDialogElement && typeof dlg.showModal === "function") {
      dlg.showModal();
    }
    return;
  }
  const closeBtn = target.closest("[data-tm-close-sample]");
  if (closeBtn) {
    const dlg = closeBtn.closest("dialog");
    if (dlg instanceof HTMLDialogElement) dlg.close();
    return;
  }
  if (target instanceof HTMLDialogElement && target.classList.contains("tm-sample-dialog")) {
    const rect = target.getBoundingClientRect();
    const inside =
      event.clientX >= rect.left &&
      event.clientX <= rect.right &&
      event.clientY >= rect.top &&
      event.clientY <= rect.bottom;
    if (!inside) target.close();
  }
});

// Progressive client filtering for Authors A-Z and Store Locator pages when rendered
document.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const azBtn = target.closest("[data-tm-az-filter]");
  if (!azBtn) return;
  const group = azBtn.getAttribute("data-tm-az-filter") || "all";
  const root = azBtn.closest(".tm-authors-page") || document;
  root.querySelectorAll("[data-tm-az-filter]").forEach((btn) => {
    btn.classList.toggle("is-active", btn === azBtn);
    btn.setAttribute("aria-pressed", btn === azBtn ? "true" : "false");
  });
  root.querySelectorAll("[data-tm-author-letter]").forEach((card) => {
    const letter = card.getAttribute("data-tm-author-letter") || "";
    const show = group === "all" || letter === group;
    card.hidden = !show;
  });
});

const filterStores = (root) => {
  const sel = root.querySelector("[data-tm-city-filter]");
  const inp = root.querySelector("[data-tm-store-search]");
  const city = sel instanceof HTMLSelectElement ? sel.value : "all";
  const q = inp instanceof HTMLInputElement ? inp.value.trim().toLowerCase() : "";
  root.querySelectorAll("[data-tm-store-city]").forEach((card) => {
    const c = card.getAttribute("data-tm-store-city") || "";
    const text = (card.getAttribute("data-tm-store-name") || card.textContent || "").toLowerCase();
    const cityOk = !city || city === "all" || c === city;
    const textOk = !q || text.includes(q);
    card.hidden = !(cityOk && textOk);
  });
};

document.addEventListener("change", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLSelectElement)) return;
  if (!target.matches("[data-tm-city-filter]")) return;
  filterStores(target.closest(".tm-stores-page") || document);
});

document.addEventListener("input", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLInputElement)) return;
  if (!target.matches("[data-tm-store-search]")) return;
  filterStores(target.closest(".tm-stores-page") || document);
});

// Upgrade lazy images inside horizontal carousels/rails so off-screen items decode cleanly
document
  .querySelectorAll(
    ".tm-feedback-row img[loading='lazy'], .tm-brands-sec img[loading='lazy'], .tm-category-sec img[loading='lazy'], .tm-author-spotlight-grid img[loading='lazy'], .tm-flash-sec img[loading='lazy'], .tm-hcards img[loading='lazy'], .tm-shelf-sec img[loading='lazy'], .tm-dual-banner-sec img[loading='lazy'], .tm-services-sec img[loading='lazy'], .tm-prod-related-sec img[loading='lazy']"
  )
  .forEach((img) => {
    img.setAttribute("loading", "eager");
  });

// Keep currency symbol attached to numeric price and avoid orphan trailing hyphen on price ranges
document.querySelectorAll(".od-product-card .tabular-nums").forEach((priceEl) => {
  Array.from(priceEl.childNodes).forEach((node) => {
    if (node.nodeType !== Node.TEXT_NODE || !node.nodeValue) return;
    const cleaned = node.nodeValue.replace(/ ₫/g, "\u00a0₫");
    const parts = cleaned.split(/\s+-\s+/);
    if (parts.length === 2 && parts[0].trim() && parts[1].trim()) {
      const frag = document.createDocumentFragment();
      const s1 = document.createElement("span");
      s1.className = "tm-price-lo";
      s1.textContent = parts[0].trim();
      const s2 = document.createElement("span");
      s2.className = "tm-price-hi";
      s2.textContent = `– ${parts[1].trim()}`;
      frag.appendChild(s1);
      frag.appendChild(document.createTextNode(" "));
      frag.appendChild(s2);
      node.replaceWith(frag);
    } else {
      node.nodeValue = cleaned;
    }
  });
});

// Horizontal rail prev/next arrow buttons
document.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const btn = target.closest("[data-tm-rail-prev], [data-tm-rail-next]");
  if (!btn) return;
  const stage = btn.closest(".tm-author-spotlight-stage, .tm-feedback-stage");
  const rail = stage ? stage.querySelector("[data-tm-rail], .tm-feedback-row") : null;
  if (!rail) return;
  const step = Math.max(220, Math.round(rail.clientWidth * 0.6));
  rail.scrollBy({
    left: btn.hasAttribute("data-tm-rail-prev") ? -step : step,
    behavior: "smooth",
  });
});

// Progressive mobile footer accordion for Chính Sách / Hướng Dẫn (< 768px)
(() => {
  const mq = window.matchMedia("(max-width: 767px)");
  const cols = document.querySelectorAll(".tm-footer-nav-col");
  if (!cols.length) return;
  cols.forEach((col) => {
    const h = col.querySelector("h3");
    if (!h) return;
    h.setAttribute("role", "button");
    h.setAttribute("tabindex", "0");
    const syncAria = () => {
      h.setAttribute("aria-expanded", col.classList.contains("is-open") ? "true" : "false");
    };
    const toggle = () => {
      if (!mq.matches) return;
      col.classList.toggle("is-open");
      syncAria();
    };
    h.addEventListener("click", toggle);
    h.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggle();
      }
    });
    syncAria();
  });
})();

// Localize Commerce Core "Products" content-type label on Vietnamese search views
if ((document.documentElement.lang || "").toLowerCase().startsWith("vi")) {
  document
    .querySelectorAll('.od-search-form option[value="product"], .od-search-result-type, .od-search-facets a[href*="type=product"]')
    .forEach((el) => {
      if (el.textContent && el.textContent.includes("Products")) {
        el.textContent = el.textContent.replace(/\bProducts\b/g, "Sản phẩm");
      }
    });
}

// Keep Shop filters collapsed on Mobile (< 1024px) unless active query params exist
if (window.matchMedia("(max-width: 1023px)").matches) {
  const qs = new URLSearchParams(window.location.search);
  const hasShopFilter = Boolean(qs.get("category") || qs.get("on_sale") || qs.get("in_stock") || qs.get("min_price") || qs.get("max_price"));
  if (!hasShopFilter) {
    document.querySelectorAll(".tm-shop-sidebar .od-commerce-facets details").forEach((d) => {
      d.removeAttribute("open");
    });
  }
}

// Keep catalog advanced filter drawer expanded on Desktop sidebar for parity with reference
if (window.matchMedia("(min-width: 1024px)").matches) {
  document.querySelectorAll(".od-commerce-taxonomy-archive form[data-od-facets] details").forEach((d) => {
    d.setAttribute("open", "");
  });
}

// Auto-submit sort dropdowns on Shop and Category mobile controls
document.addEventListener("change", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLSelectElement)) return;
  if (!target.matches(".tm-shop-sort select[name='sort'], [data-tm-auto-sort]")) return;
  const form = target.closest("form");
  if (form) {
    if (typeof form.requestSubmit === "function") form.requestSubmit();
    else form.submit();
  }
});

// Highlight active Shop sort link and price range link based on URL params
(() => {
  const params = new URLSearchParams(window.location.search);
  const curSort = params.get("sort") || "";
  const curMin = params.get("min_price") || "";
  const curMax = params.get("max_price") || "";

  document.querySelectorAll(".tm-sort-bar a").forEach((a) => {
    try {
      const linkUrl = new URL(a.getAttribute("href") || "", window.location.origin);
      const linkSort = linkUrl.searchParams.get("sort") || "";
      a.classList.toggle("is-active", linkSort === curSort);
    } catch {}
  });

  document.querySelectorAll(".tm-price-box a").forEach((a) => {
    try {
      const linkUrl = new URL(a.getAttribute("href") || "", window.location.origin);
      const lMin = linkUrl.searchParams.get("min_price") || "";
      const lMax = linkUrl.searchParams.get("max_price") || "";
      a.classList.toggle("is-active", lMin === curMin && lMax === curMax);
    } catch {}
  });
})();

// Hide Mobile Sticky Buy Bar at scrollY=0 so it never overlaps Product H1; reveal after scrolling past primary CTA
(() => {
  const stickyBar = document.querySelector("[data-od-sticky-buy-bar]");
  if (!stickyBar) return;
  const buyBtn = document.querySelector("[data-od-buy-box] [data-od-add-to-cart]");
  const updateStickyVisibility = () => {
    if (!window.matchMedia("(max-width: 767px)").matches) {
      stickyBar.classList.remove("is-visible");
      return;
    }
    const y = window.scrollY || window.pageYOffset || 0;
    let passedPrimary = y > 560;
    if (buyBtn) {
      const rect = buyBtn.getBoundingClientRect();
      passedPrimary = y > 360 && rect.bottom < 0;
    }
    stickyBar.classList.toggle("is-visible", passedPrimary);
  };
  updateStickyVisibility();
  window.addEventListener("scroll", updateStickyVisibility, { passive: true });
  window.addEventListener("resize", updateStickyVisibility, { passive: true });
})();

// Frequently Bought Together interactive combo calculation and real Commerce Cart API integration
(() => {
  const fmtVnd = (minor) => `${new Intl.NumberFormat("vi-VN").format(Math.max(0, Number(minor) || 0))}\u00a0₫`;
  const recalc = (root) => {
    const items = [...root.querySelectorAll("[data-tm-fb-item]")];
    let total = 0;
    let count = 0;
    items.forEach((cb) => {
      if (cb instanceof HTMLInputElement && cb.checked && !cb.disabled) {
        total += parseInt(cb.getAttribute("data-price-minor") || "0", 10) || 0;
        count += 1;
      }
    });
    const totalEl = root.querySelector("[data-tm-fb-total]");
    const countEl = root.querySelector("[data-tm-fb-count]");
    const addBtn = root.querySelector("[data-tm-fb-add]");
    if (totalEl) totalEl.textContent = fmtVnd(total);
    if (countEl) countEl.textContent = `(${count} sản phẩm đã chọn)`;
    if (addBtn instanceof HTMLButtonElement) addBtn.disabled = count === 0;
  };

  document.addEventListener("change", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement) || !target.matches("[data-tm-fb-item]")) return;
    const root = target.closest("[data-tm-frequently-bought]");
    if (root) recalc(root);
  });

  document.addEventListener("click", async (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const addBtn = target.closest("[data-tm-fb-add]");
    if (!(addBtn instanceof HTMLButtonElement)) return;
    const root = addBtn.closest("[data-tm-frequently-bought]");
    if (!root) return;
    const variantIds = [...root.querySelectorAll("[data-tm-fb-item]:checked")]
      .map((cb) => parseInt(cb.getAttribute("data-variant-id") || "0", 10))
      .filter((id) => id > 0);
    if (!variantIds.length) return;

    const statusEl = root.querySelector("[data-tm-fb-status]");
    const origText = addBtn.textContent || "Thêm vào giỏ";
    addBtn.disabled = true;
    addBtn.textContent = "Đang thêm...";
    if (statusEl) statusEl.textContent = "";

    let lastCart = null;
    let addedCount = 0;
    try {
      for (const vid of variantIds) {
        const resp = await fetch("/api/public/commerce/cart/items", {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ variant_id: vid, qty: 1 }),
        });
        if (resp.ok) {
          lastCart = await resp.json();
          addedCount += 1;
        }
      }
      if (lastCart) {
        window.dispatchEvent(new CustomEvent("od:cart-updated", { detail: lastCart }));
        document.querySelectorAll("[data-od-cart-badge-count]").forEach((el) => {
          if (typeof lastCart.item_count === "number") {
            el.textContent = String(lastCart.item_count);
          }
        });
      }
      if (statusEl) {
        statusEl.textContent =
          addedCount > 0 ? `Đã thêm ${addedCount} sản phẩm vào giỏ hàng.` : "Không thể thêm sản phẩm vào giỏ.";
      }
    } catch {
      if (statusEl) statusEl.textContent = "Có lỗi kết nối khi thêm vào giỏ.";
    } finally {
      addBtn.textContent = origText;
      recalc(root);
    }
  });
})();

// Align Blog/Article breadcrumb label & active nav highlight cleanly on /tin-tuc and single posts
(() => {
  const isBlog = Boolean(document.querySelector(".tm-main-blog"));
  const isArticle = Boolean(document.querySelector(".tm-main-article"));
  if (isBlog) {
    const cur = document.querySelector(".tm-main-blog .od-breadcrumbs li[aria-current='page']");
    if (cur && cur.textContent && cur.textContent.trim() === "Bài viết") {
      cur.textContent = "Tin tức";
    }
  }
  if (isArticle) {
    document.querySelectorAll(".tm-main-article .od-breadcrumbs a").forEach((a) => {
      if (a.textContent && a.textContent.trim() === "Bài viết") {
        a.textContent = "Tin tức";
        a.setAttribute("href", "/tin-tuc");
      }
    });
    document.querySelectorAll(".tm-main-header .od-menu a[href='/tin-tuc']").forEach((a) => {
      a.classList.add("text-od-primary");
      a.setAttribute("aria-current", "page");
    });
  }
})();
