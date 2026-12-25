// Progressive enhancement for Tán Lá theme (0 external dependencies)

// Close open submenu <details class="od-menu-sub[open]"> on Escape before drawer
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  const openSubs = document.querySelectorAll("details.od-menu-sub[open]");
  if (!openSubs.length) return;
  openSubs.forEach((el) => el.removeAttribute("open"));
  event.preventDefault();
  event.stopPropagation();
});

// Close open submenu dropdowns on outside click
document.addEventListener("click", (event) => {
  const openSubs = document.querySelectorAll("details.od-menu-sub[open]");
  openSubs.forEach((el) => {
    if (!el.contains(event.target)) {
      el.removeAttribute("open");
    }
  });
});

// Ensure lazy images inside hidden tab panels, carousel slides, and lightboxes load eagerly
const eagerLazyImages = () => {
  document
    .querySelectorAll("main img[loading='lazy'], img[data-od-lb-img][loading='lazy']")
    .forEach((img) => {
      img.loading = "eager";
      img.removeAttribute("loading");
      if (!img.complete && img.getAttribute("src")) {
        const src = img.getAttribute("src");
        img.setAttribute("src", src);
      }
    });
};

const initMobileFooterAccordions = () => {
  document.querySelectorAll(".tl-footer-acc-col h3").forEach((heading) => {
    if (heading.dataset.tlAccInit) return;
    heading.dataset.tlAccInit = "1";
    heading.setAttribute("role", "button");
    heading.setAttribute("tabindex", "0");
    heading.setAttribute("aria-expanded", "false");
    const toggle = () => {
      if (window.innerWidth > 767) return;
      const col = heading.closest(".tl-footer-acc-col");
      if (!col) return;
      const open = col.classList.toggle("is-open");
      heading.setAttribute("aria-expanded", open ? "true" : "false");
    };
    heading.addEventListener("click", toggle);
    heading.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggle();
      }
    });
  });
};

// Progressive store locator filter & active branch highlight on /he-thong-cua-hang
const initStoreLocator = () => {
  const root = document.querySelector("[data-tl-stores-panel]");
  if (!root) return;
  const citySelect = root.querySelector("[data-tl-city-select]");
  const districtSelect = root.querySelector("[data-tl-district-select]");
  const cards = [...root.querySelectorAll("[data-tl-branch]")];
  const details = [...document.querySelectorAll("[data-tl-detail-idx]")];

  const selectBranch = (card) => {
    const idx = card.dataset.tlIdx;
    cards.forEach((c) => c.classList.toggle("is-active", c === card));
    details.forEach((d) => {
      d.hidden = d.dataset.tlDetailIdx !== idx;
    });
  };

  const filterBranches = () => {
    const city = citySelect ? citySelect.value : "";
    const district = districtSelect ? districtSelect.value : "";
    let firstVisible = null;
    cards.forEach((card) => {
      const okCity = !city || card.dataset.city === city;
      const okDist = !district || card.dataset.district === district;
      const visible = okCity && okDist;
      card.hidden = !visible;
      if (visible && !firstVisible) firstVisible = card;
    });
    if (firstVisible) selectBranch(firstVisible);
  };

  if (citySelect) {
    citySelect.addEventListener("change", () => {
      if (districtSelect) {
        const city = citySelect.value;
        districtSelect.querySelectorAll("option").forEach((opt) => {
          if (!opt.value) {
            opt.hidden = false;
            return;
          }
          opt.hidden = Boolean(city && opt.dataset.city !== city);
        });
        districtSelect.value = "";
      }
      filterBranches();
    });
  }
  if (districtSelect) {
    districtSelect.addEventListener("change", filterBranches);
  }
  cards.forEach((card) => {
    card.addEventListener("click", () => selectBranch(card));
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectBranch(card);
      }
    });
  });
};

const initProductStickyBar = () => {
  const bar = document.querySelector("[data-od-sticky-buy-bar]");
  const cta = document.querySelector(
    ".tl-prod-buybox [data-od-add-to-cart], .tl-prod-buybox button[type='submit']"
  );
  if (!bar || !cta) return;
  const sync = () => {
    const rect = cta.getBoundingClientRect();
    bar.classList.toggle("is-visible", rect.bottom < 0);
  };
  sync();
  window.addEventListener("scroll", sync, { passive: true });
  window.addEventListener("resize", sync, { passive: true });
};

const initFeaturedStockCount = () => {
  const buyBox = document.querySelector(".tl-featured-buybox .od-buy-box");
  if (!buyBox) return;
  const stockEl = buyBox.querySelector("[data-od-stock]");
  const scriptEl = buyBox.querySelector("script[type='application/json']");
  if (!stockEl || !scriptEl) return;
  let data;
  try {
    data = JSON.parse(scriptEl.textContent || "null");
  } catch {
    return;
  }
  const variants = Array.isArray(data) ? data : data?.variants;
  if (!Array.isArray(variants) || !variants.length) return;
  const syncQty = () => {
    const skuEl = buyBox.querySelector("[data-od-sku]");
    const sku = skuEl ? skuEl.textContent.trim() : "";
    const match =
      variants.find((v) => v && v.sku === sku) ||
      variants.find((v) => v && v.is_default) ||
      variants[0];
    if (!match) return;
    const qty = Number(match.available_qty ?? match.stock_qty);
    if (Number.isFinite(qty) && qty > 0) {
      stockEl.dataset.tlQty = `Còn lại ${qty} trong kho`;
    } else {
      delete stockEl.dataset.tlQty;
    }
  };
  syncQty();
  buyBox.addEventListener("click", (event) => {
    if (event.target.closest("[data-od-opt-idx]")) {
      window.requestAnimationFrame(syncQty);
    }
  });
};

const initCollapsibleShopIntro = () => {
  document.querySelectorAll(".tl-shop-intro-box[data-tl-collapsible]").forEach((box) => {
    if (box.dataset.tlIntroInit) return;
    box.dataset.tlIntroInit = "1";
    box.classList.add("is-collapsed");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "tl-intro-toggle";
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-label", "Mở rộng hoặc thu gọn giới thiệu");
    btn.addEventListener("click", () => {
      const collapsed = box.classList.toggle("is-collapsed");
      btn.setAttribute("aria-expanded", collapsed ? "false" : "true");
    });
    box.appendChild(btn);
  });
};

const initShopActiveFiltersAndSort = () => {
  const params = new URLSearchParams(window.location.search);
  const sort = params.get("sort") || "default";
  document.querySelectorAll(".tl-sort-bar .tl-sort-link").forEach((a) => {
    a.classList.toggle("is-active", a.dataset.sort === sort);
  });
  const activeNav = document.querySelector("[data-od-active-filters]");
  if (activeNav) {
    const filterKeys = ["category", "tag", "min_price", "max_price", "on_sale", "in_stock", "q", "stars"];
    const hasFilter = filterKeys.some((k) => {
      const v = params.get(k);
      return v !== null && v !== "";
    });
    activeNav.classList.toggle("is-empty", !hasFilter);
  }
  const currentSearch = window.location.search;
  if (currentSearch) {
    document.querySelectorAll(".tl-facet-link-list a").forEach((a) => {
      const url = new URL(a.href, window.location.origin);
      let matched = true;
      url.searchParams.forEach((v, k) => {
        if (params.get(k) !== v) matched = false;
      });
      if (matched && [...url.searchParams.keys()].length > 0) {
        a.classList.add("is-active");
      }
    });
  }
};

const initShopMobileDrawerBar = () => {
  const sidebar = document.querySelector(".tl-shop-sidebar");
  if (!sidebar || sidebar.dataset.tlMobBarInit) return;
  sidebar.dataset.tlMobBarInit = "1";
  const catsBox = sidebar.querySelector(".tl-cats-box");
  const filtersBox = sidebar.querySelector(".tl-filters-box");
  const sortCol = document.querySelector(".tl-shop-sort-col");
  const params = new URLSearchParams(window.location.search);
  const filterKeys = ["category", "tag", "min_price", "max_price", "on_sale", "in_stock", "q", "stars"];
  const activeCount = filterKeys.reduce((sum, k) => {
    const vals = params.getAll(k).filter((v) => v !== "");
    return sum + vals.length;
  }, 0);
  const bar = document.createElement("div");
  bar.className = "tl-mob-filter-bar";
  const mkBtn = (html, target, extraCls = "") => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `tl-mob-filter-btn ${extraCls}`.trim();
    b.setAttribute("aria-expanded", "false");
    b.innerHTML = html;
    b.addEventListener("click", () => {
      const willOpen = !sidebar.classList.contains(`open-${target}`);
      sidebar.classList.remove("open-filters", "open-sort");
      bar.querySelectorAll("button").forEach((btn) => btn.setAttribute("aria-expanded", "false"));
      if (sortCol) sortCol.classList.remove("is-mob-open");
      if (willOpen) {
        if (target === "sort" && sortCol) {
          sidebar.classList.add("open-sort");
          sortCol.classList.add("is-mob-open");
        } else {
          sidebar.classList.add("open-filters");
        }
        b.setAttribute("aria-expanded", "true");
      }
    });
    return b;
  };
  if (sortCol) {
    bar.appendChild(
      mkBtn('<span class="tl-mob-ico" aria-hidden="true">⇅</span><span>Sắp xếp</span>', "sort", "tl-mob-btn-sort")
    );
  }
  if (filtersBox || catsBox) {
    bar.appendChild(
      mkBtn(
        `<span class="tl-mob-filter-count" aria-label="${activeCount} bộ lọc đang chọn">${activeCount}</span><span class="tl-mob-ico" aria-hidden="true">▼</span><span>Bộ lọc</span>`,
        "filters",
        "tl-mob-btn-filter"
      )
    );
  }
  if (bar.children.length) {
    sidebar.prepend(bar);
  }
};

const initRowCarouselArrows = () => {
  const configs = [
    { wrapSel: ".tl-pgrid-root", trackSel: ":scope > .tl-pgrid-grid", label: "sản phẩm" },
    { wrapSel: ".tl-home-blog-sec .builder-list, [data-node-id='tl-home-blog-sec'] .builder-list", trackSel: ":scope > .grid, :scope > ul", label: "tin tức" },
  ];
  configs.forEach(({ wrapSel, trackSel, label }) => {
    document.querySelectorAll(wrapSel).forEach((wrap) => {
      if (wrap.dataset.tlArrowsInit) return;
      const track = wrap.querySelector(trackSel);
      if (!track || track.children.length < 2) return;
      wrap.dataset.tlArrowsInit = "1";
      wrap.classList.add("tl-row-carousel-wrap");
      const inFengShui = Boolean(wrap.closest(".tl-fengshui-tabs"));
      if (inFengShui) {
        wrap.classList.add("tl-fs-pgrid-wrap");
      }
      const mkArrow = (dir, glyph, aria) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `tl-row-arrow tl-row-arrow-${dir}`;
        btn.setAttribute("aria-label", aria);
        btn.textContent = glyph;
        btn.addEventListener("click", () => {
          const step = Math.max(220, Math.round(track.clientWidth * 0.75));
          const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
          if (maxScroll <= 4) return;
          if (dir === "next") {
            track.scrollTo({
              left: track.scrollLeft >= maxScroll - 8 ? 0 : Math.min(maxScroll, track.scrollLeft + step),
              behavior: "smooth",
            });
          } else {
            track.scrollTo({
              left: track.scrollLeft <= 8 ? maxScroll : Math.max(0, track.scrollLeft - step),
              behavior: "smooth",
            });
          }
        });
        return btn;
      };
      const bar = document.createElement("div");
      bar.className = "tl-row-arrows-bar";
      const prev = mkArrow("prev", "‹", `Xem ${label} trước`);
      const next = mkArrow("next", "›", `Xem ${label} tiếp theo`);
      bar.appendChild(prev);
      bar.appendChild(next);
      wrap.appendChild(bar);
      const syncVis = () => {
        const scrollable = track.scrollWidth > track.clientWidth + 6;
        wrap.classList.toggle("is-scrollable", scrollable);
      };
      syncVis();
      window.addEventListener("resize", syncVis, { passive: true });
    });
  });
};

const initMobileCarouselDots = () => {
  const targets = [
    { sel: ".tl-cats-grid-row", label: "Danh mục nổi bật", pages: 2 },
    { sel: ".tl-blog-band .builder-list > ul, .tl-blog-band .builder-list > .grid", label: "Tin tức mới nhất" },
  ];
  targets.forEach(({ sel, label, pages }) => {
    document.querySelectorAll(sel).forEach((track) => {
      if (track.dataset.tlDotsInit) return;
      const count = pages || track.children.length;
      if (count <= 1) return;
      track.dataset.tlDotsInit = "1";
      const nav = document.createElement("div");
      nav.className = "tl-scroll-dots";
      nav.setAttribute("aria-label", label);
      const btns = [];
      for (let i = 0; i < count; i++) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "tl-scroll-dot" + (i === 0 ? " is-active" : "");
        b.setAttribute("aria-label", `${label} ${i + 1}`);
        b.addEventListener("click", () => {
          const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
          const left = count > 1 ? (maxScroll * i) / (count - 1) : 0;
          track.scrollTo({ left, behavior: "smooth" });
        });
        nav.appendChild(b);
        btns.push(b);
      }
      track.after(nav);
      const sync = () => {
        const maxScroll = Math.max(1, track.scrollWidth - track.clientWidth);
        const idx = Math.min(count - 1, Math.round((track.scrollLeft / maxScroll) * (count - 1)));
        btns.forEach((b, k) => b.classList.toggle("is-active", k === idx));
      };
      track.addEventListener("scroll", sync, { passive: true });
    });
  });
};

const initVoucherCopyAndInfo = () => {
  const copyText = async (val) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(val);
        return true;
      }
    } catch {
      // Fallback below
    }
    const ta = document.createElement("textarea");
    ta.value = val;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  };

  document.querySelectorAll("[data-tl-copy-code]").forEach((btn) => {
    if (btn.dataset.tlCopyInit) return;
    btn.dataset.tlCopyInit = "1";
    const defaultLabel = btn.textContent.trim();
    btn.addEventListener("click", async () => {
      const code = btn.dataset.tlCopyCode || "";
      if (!code) return;
      const ok = await copyText(code);
      btn.textContent = ok ? "Đã chép" : code;
      btn.classList.add("is-copied");
      window.setTimeout(() => {
        btn.textContent = defaultLabel;
        btn.classList.remove("is-copied");
      }, 1800);
    });
  });

  document.querySelectorAll(".tl-voucher-info-btn").forEach((btn) => {
    if (btn.dataset.tlInfoInit) return;
    btn.dataset.tlInfoInit = "1";
    btn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      const card = btn.closest(".tl-voucher-card");
      if (!card) return;
      const desc = btn.getAttribute("title") || "";
      let tip = card.querySelector(".tl-voucher-popover");
      const wasOpen = Boolean(tip);
      document.querySelectorAll(".tl-voucher-popover").forEach((el) => el.remove());
      if (!wasOpen && desc) {
        tip = document.createElement("div");
        tip.className = "tl-voucher-popover";
        tip.setAttribute("role", "tooltip");
        tip.textContent = desc;
        card.appendChild(tip);
      }
    });
  });

  document.addEventListener("click", (ev) => {
    if (!ev.target.closest(".tl-voucher-card")) {
      document.querySelectorAll(".tl-voucher-popover").forEach((el) => el.remove());
    }
  });
};

const formatVnd = (amount) => {
  const num = Math.max(0, Math.round(Number(amount) || 0));
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " ₫";
};

const parsePriceMinor = (rawMinor, rawText) => {
  const n = Number(rawMinor);
  if (Number.isFinite(n) && n > 0) return n;
  const firstPart = String(rawText || "").split(/[-–]/)[0];
  const digits = firstPart.replace(/\D/g, "");
  return digits ? Number(digits) : 0;
};

const initCrossSellBundle = () => {
  document.querySelectorAll("[data-tl-cross-sell]").forEach((root) => {
    if (root.dataset.tlXsellInit) return;
    root.dataset.tlXsellInit = "1";
    const cards = [...root.querySelectorAll("[data-tl-xsell-item]")];
    const totalEl = root.querySelector("[data-tl-xsell-total]");
    const addBtn = root.querySelector("[data-tl-xsell-add]");
    const msgEl = root.querySelector("[data-tl-xsell-msg]");
    if (!cards.length || !totalEl || !addBtn) return;

    const recalc = () => {
      let sum = 0;
      let count = 0;
      cards.forEach((card) => {
        const chk = card.querySelector("[data-tl-xsell-check]");
        if (!chk || !chk.checked || chk.disabled) return;
        const vid = Number(card.dataset.variantId || 0);
        const price = parsePriceMinor(card.dataset.priceMinor, card.dataset.priceText);
        if (price > 0) sum += price;
        if (vid > 0) count += 1;
      });
      totalEl.textContent = formatVnd(sum);
      addBtn.disabled = count === 0;
    };

    cards.forEach((card) => {
      const chk = card.querySelector("[data-tl-xsell-check]");
      const sel = card.querySelector("[data-tl-xsell-variant]");
      const priceEl = card.querySelector("[data-tl-xsell-price]");
      if (chk) chk.addEventListener("change", recalc);

      if (card.dataset.kind === "variable" && card.dataset.slug && sel) {
        fetch(`/api/public/commerce/products/${encodeURIComponent(card.dataset.slug)}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((data) => {
            const variants = data?.variants || data?.product?.variants || [];
            const inStock = variants.filter((v) => v && v.in_stock && v.id);
            if (!inStock.length) return;
            sel.replaceChildren();
            inStock.forEach((v, idx) => {
              const opt = document.createElement("option");
              opt.value = String(v.id);
              opt.dataset.priceMinor = String(v.price_minor || 0);
              opt.dataset.priceText = v.price_formatted || formatVnd(v.price_minor || 0);
              opt.textContent = `${v.title || v.sku} - ${opt.dataset.priceText}`;
              if (v.is_default || idx === 0) opt.selected = true;
              sel.appendChild(opt);
            });
            const syncVar = () => {
              const chosen = sel.options[sel.selectedIndex];
              if (!chosen) return;
              card.dataset.variantId = chosen.value;
              card.dataset.priceMinor = chosen.dataset.priceMinor || "";
              card.dataset.priceText = chosen.dataset.priceText || "";
              if (priceEl && chosen.dataset.priceText) {
                priceEl.textContent = chosen.dataset.priceText;
              }
              recalc();
            };
            sel.hidden = false;
            sel.addEventListener("change", syncVar);
            syncVar();
          })
          .catch(() => {
            // Keep link fallback intact if variant metadata endpoint is unavailable
          });
      }
    });

    recalc();

    addBtn.addEventListener("click", async () => {
      const selected = cards.filter((card) => {
        const chk = card.querySelector("[data-tl-xsell-check]");
        return chk && chk.checked && !chk.disabled && Number(card.dataset.variantId || 0) > 0;
      });
      if (!selected.length) return;
      const origLabel = addBtn.textContent.trim();
      addBtn.disabled = true;
      addBtn.textContent = "Đang thêm...";
      if (msgEl) msgEl.textContent = "";
      let added = 0;
      let lastCart = null;
      try {
        for (const card of selected) {
          const vid = Number(card.dataset.variantId);
          const res = await fetch("/api/public/commerce/cart/items", {
            method: "POST",
            credentials: "same-origin",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ variant_id: vid, qty: 1 }),
          });
          if (!res.ok) {
            throw new Error(`HTTP ${res.status}`);
          }
          lastCart = await res.json();
          added += 1;
        }
        if (lastCart) {
          window.dispatchEvent(new CustomEvent("od:cart-updated", { detail: lastCart }));
        }
        if (msgEl) {
          const cartLink = document.createElement("a");
          cartLink.href = "/cart";
          cartLink.textContent = "Xem giỏ hàng";
          msgEl.replaceChildren(
            document.createTextNode(`Đã thêm ${added} sản phẩm — `),
            cartLink
          );
        }
        addBtn.textContent = "Đã thêm vào giỏ";
      } catch {
        if (msgEl) {
          msgEl.textContent = "Không thể thêm sản phẩm mua kèm. Vui lòng thử lại.";
        }
        addBtn.textContent = origLabel;
      } finally {
        window.setTimeout(() => {
          addBtn.textContent = origLabel;
          recalc();
        }, 2000);
      }
    });
  });
};

const initTheme = () => {
  eagerLazyImages();
  initMobileFooterAccordions();
  initStoreLocator();
  initProductStickyBar();
  initFeaturedStockCount();
  initCollapsibleShopIntro();
  initShopActiveFiltersAndSort();
  initShopMobileDrawerBar();
  initMobileCarouselDots();
  initRowCarouselArrows();
  initVoucherCopyAndInfo();
  initCrossSellBundle();
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initTheme);
} else {
  initTheme();
}
