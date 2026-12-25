/* Mầm Nhỏ — Progressive Enhancement ES Module (0 CDN, zero HTML injection) */

const setText = (el, val) => {
  if (!el || val == null) return;
  if (el.firstChild && el.firstChild.nodeType === Node.TEXT_NODE) {
    el.firstChild.nodeValue = String(val);
  } else {
    el.replaceChildren(document.createTextNode(String(val)));
  }
};

// 1. Eager image reveal & synchronous decode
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

// 2. Active navigation highlighting
const curPath = window.location.pathname.replace(/\/+$/, "") || "/";
for (const link of document.querySelectorAll(".mn-nav a[href], .mn-header a[href]")) {
  try {
    const p = new URL(link.href, window.location.origin).pathname.replace(/\/+$/, "") || "/";
    if (p === curPath || (p !== "/" && p !== "/shop" && curPath.startsWith(p + "/")) || (p === "/shop" && curPath === "/shop")) {
      link.setAttribute("aria-current", "page");
    }
  } catch {
    // ignore malformed URL
  }
}

// 3. Hero Full-Bleed 2-Slide Carousel
for (const hero of document.querySelectorAll("[data-mn-hero]")) {
  const slides = Array.from(hero.querySelectorAll("[data-mn-hero-slide]"));
  const dots = Array.from(hero.querySelectorAll("[data-mn-hero-dot]"));
  const prevBtn = hero.querySelector("[data-mn-hero-prev]");
  const nextBtn = hero.querySelector("[data-mn-hero-next]");
  if (slides.length < 2) continue;

  let index = 0;
  let timerId = 0;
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
    eagerRevealHiddenImgs(slides[index]);
  };

  prevBtn?.addEventListener("click", () => activate(index - 1));
  nextBtn?.addEventListener("click", () => activate(index + 1));
  dots.forEach((dot, i) => dot.addEventListener("click", () => activate(i)));

  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const startAuto = () => {
      window.clearInterval(timerId);
      timerId = window.setInterval(() => activate(index + 1), 6500);
    };
    const stopAuto = () => window.clearInterval(timerId);
    hero.addEventListener("mouseenter", stopAuto);
    hero.addEventListener("mouseleave", startAuto);
    hero.addEventListener("focusin", stopAuto);
    hero.addEventListener("focusout", startAuto);
    startAuto();
  }
}

// 4. Close open submenus & active modals on Escape / outside click
const closeAllModals = () => {
  for (const modal of document.querySelectorAll("[data-mn-modal]:not([hidden])")) {
    modal.setAttribute("hidden", "");
    document.body.classList.remove("mn-modal-open");
  }
};

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  closeAllModals();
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

// 5. Footer newsletter placeholder & mobile accordion (for policy/support columns)
for (const form of document.querySelectorAll("footer.mn-footer form.builder-contact-form")) {
  for (const field of form.querySelectorAll(".builder-contact-field")) {
    const label = field.querySelector("label");
    const input = field.querySelector("input, textarea");
    const text = label?.textContent?.trim();
    if (input && text && !input.getAttribute("placeholder")) {
      input.setAttribute("placeholder", text);
    }
  }
}

for (const form of document.querySelectorAll(".mn-main form.builder-contact-form")) {
  for (const field of form.querySelectorAll(".builder-contact-field")) {
    const label = field.querySelector("label");
    const input = field.querySelector("input, textarea");
    const text = label?.textContent?.trim();
    if (input && text && !input.getAttribute("placeholder")) {
      const prefix = form.closest("[data-placeholder-prefix]")?.getAttribute("data-placeholder-prefix") || "";
      input.setAttribute("placeholder", prefix ? `${prefix} ${text.toLowerCase()}` : text);
    }
  }
}

for (const col of document.querySelectorAll("footer.mn-footer .mn-foot-col:not(.mn-foot-nl-col):not(.mn-foot-brand-col)")) {
  const heading = col.querySelector(".mn-foot-heading");
  if (!heading) continue;
  const isMobileFooter = window.matchMedia("(max-width: 767px)").matches;
  col.classList.add("is-collapsible");
  col.classList.toggle("is-open", !isMobileFooter);
  heading.setAttribute("role", "button");
  heading.setAttribute("tabindex", "0");
  heading.setAttribute("aria-expanded", isMobileFooter ? "false" : "true");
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

// 6. Coupon ticket quick copy with attribute-driven visual feedback
for (const card of document.querySelectorAll("[data-mn-coupon-card], .mn-coupon-card")) {
  const codeEl = card.querySelector("[data-mn-coupon-code], .mn-coupon-code");
  const btn = card.querySelector("[data-mn-copy-btn], a.mn-coupon-btn, button.mn-coupon-btn");
  if (!codeEl || !btn) continue;
  const origLabel = (btn.textContent || "").trim();
  const copiedLabel = btn.getAttribute("data-copied-label") || origLabel;
  btn.addEventListener("click", (ev) => {
    if (btn.tagName === "BUTTON") ev.preventDefault();
    const raw = (codeEl.getAttribute("data-code") || codeEl.textContent || "").trim();
    const code = raw.replace(/^Mã:\s*/i, "");
    if (code && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    btn.classList.add("is-copied");
    setText(btn, copiedLabel);
    window.setTimeout(() => {
      btn.classList.remove("is-copied");
      setText(btn, origLabel);
    }, 2000);
  });
}

// 7. Re-reveal images when switching tabs (core/tabs & custom tabs)
for (const tabs of document.querySelectorAll("[data-od-tabs-root], .od-tabs, [data-mn-tabs]")) {
  const tabBtns = Array.from(tabs.querySelectorAll("[data-mn-tab-btn]"));
  const tabPanels = Array.from(tabs.querySelectorAll("[data-mn-tab-panel]"));
  if (tabBtns.length && tabPanels.length) {
    tabBtns.forEach((btn, idx) => {
      btn.addEventListener("click", () => {
        tabBtns.forEach((b, i) => {
          const on = i === idx;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-selected", on ? "true" : "false");
        });
        tabPanels.forEach((p, i) => {
          const on = i === idx;
          if (on) p.removeAttribute("hidden");
          else p.setAttribute("hidden", "");
        });
        eagerRevealHiddenImgs(tabPanels[idx]);
      });
    });
  }
  tabs.addEventListener("click", (ev) => {
    const btn = ev.target instanceof Element ? ev.target.closest("[role='tab'], button") : null;
    if (!btn) return;
    requestAnimationFrame(() => eagerRevealHiddenImgs(tabs));
  });
}

// 8. Flash Sale & Promo Hero Countdown Ticker
for (const cd of document.querySelectorAll("[data-mn-countdown]")) {
  const daysEl = cd.querySelector("[data-cd-days]");
  const hrsEl = cd.querySelector("[data-cd-hours]");
  const minEl = cd.querySelector("[data-cd-mins]");
  const secEl = cd.querySelector("[data-cd-secs]");
  if (!hrsEl || !minEl || !secEl) continue;

  const initSecs = parseInt(cd.getAttribute("data-seconds") || "34635", 10);
  let remaining = Number.isNaN(initSecs) || initSecs <= 0 ? 34635 : initSecs;
  const pad = (n) => (n < 10 ? `0${n}` : `${n}`);
  const paint = () => {
    const d = Math.floor(remaining / 86400);
    const h = daysEl ? Math.floor((remaining % 86400) / 3600) : Math.floor(remaining / 3600) % 24;
    const m = Math.floor((remaining % 3600) / 60);
    const s = remaining % 60;
    if (daysEl) setText(daysEl, pad(d));
    setText(hrsEl, pad(h));
    setText(minEl, pad(m));
    setText(secEl, pad(s));
  };
  paint();
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    window.setInterval(() => {
      remaining = remaining > 0 ? remaining - 1 : initSecs;
      paint();
    }, 1000);
  }
}

// 9. Product Shelf Horizontal Carousel & Circular Gallery Swatch Switcher
for (const trackWrap of document.querySelectorAll("[data-mn-carousel]")) {
  const track = trackWrap.querySelector("[data-mn-track]");
  const prev = trackWrap.querySelector("[data-mn-track-prev]");
  const next = trackWrap.querySelector("[data-mn-track-next]");
  if (!track) continue;
  const scrollByStep = (dir) => {
    const step = Math.max(260, Math.round(track.clientWidth * 0.78));
    track.scrollBy({ left: dir * step, behavior: "smooth" });
  };
  prev?.addEventListener("click", () => scrollByStep(-1));
  next?.addEventListener("click", () => scrollByStep(1));
}

document.addEventListener("click", (ev) => {
  const sw = ev.target instanceof Element ? ev.target.closest("[data-mn-swatch-img]") : null;
  if (!sw) return;
  const card = sw.closest(".mn-card, .od-product-card");
  const mainImg = card?.querySelector("[data-mn-card-img], .od-product-card-img");
  const nextSrc = sw.getAttribute("data-mn-swatch-img");
  if (mainImg && nextSrc) {
    mainImg.setAttribute("src", nextSrc);
    card.querySelectorAll("[data-mn-swatch-img]").forEach((el) => el.classList.remove("is-active"));
    sw.classList.add("is-active");
  }
});

// 10. Hotspot Banner Interactive Pins ("Bé trai năng động mỗi ngày")
for (const hs of document.querySelectorAll("[data-mn-hotspot]")) {
  const pins = Array.from(hs.querySelectorAll("[data-mn-pin]"));
  const popCards = Array.from(hs.querySelectorAll("[data-mn-pin-card]"));
  const activatePin = (pinId) => {
    const targetPin = pins.find((p) => p.getAttribute("data-mn-pin") === pinId);
    const wasActive = targetPin?.classList.contains("is-active");
    pins.forEach((p) => {
      const on = !wasActive && p.getAttribute("data-mn-pin") === pinId;
      p.classList.toggle("is-active", on);
      p.setAttribute("aria-pressed", on ? "true" : "false");
    });
    popCards.forEach((c) => {
      const on = !wasActive && c.getAttribute("data-mn-pin-card") === pinId;
      if (on) c.removeAttribute("hidden");
      else c.setAttribute("hidden", "");
    });
  };
  pins.forEach((p) => {
    p.addEventListener("click", () => activatePin(p.getAttribute("data-mn-pin") || "1"));
  });
}

// 11. Shop-the-Look Tabs & Multi-Add Set ("Bộ sưu tập bé yêu")
for (const stl of document.querySelectorAll("[data-mn-stl]")) {
  const lookBtns = Array.from(stl.querySelectorAll("[data-mn-look-btn]"));
  const lookPanels = Array.from(stl.querySelectorAll("[data-mn-look-panel]"));
  lookBtns.forEach((btn, idx) => {
    btn.addEventListener("click", () => {
      lookBtns.forEach((b, i) => {
        const on = i === idx;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-selected", on ? "true" : "false");
      });
      lookPanels.forEach((panel, i) => {
        const on = i === idx;
        if (on) panel.removeAttribute("hidden");
        else panel.setAttribute("hidden", "");
      });
      eagerRevealHiddenImgs(lookPanels[idx]);
    });
  });

  for (const buyAll of stl.querySelectorAll("[data-mn-buy-set]")) {
    buyAll.addEventListener("click", async () => {
      const panel = buyAll.closest("[data-mn-look-panel], [data-mn-mix-panel]") || stl;
      const checked = Array.from(panel.querySelectorAll("input[data-mn-set-variant]:checked"));
      const selected = Array.from(panel.querySelectorAll("select[data-mn-set-select]"));
      const vids = [
        ...checked.map((c) => parseInt(c.getAttribute("data-mn-set-variant") || "0", 10)),
        ...selected.map((s) => parseInt(s.value || "0", 10)),
      ].filter((v) => v > 0);
      if (!vids.length) return;
      buyAll.setAttribute("disabled", "disabled");
      try {
        let lastCart = null;
        for (const vid of vids) {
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
        if (drawerTrigger instanceof HTMLElement) drawerTrigger.click();
      } catch {
        // ignore transient network failure
      } finally {
        buyAll.removeAttribute("disabled");
      }
    });
  }
}

// 12. Local Modal System (Video Reels 9:16 + PDP Policy + PDP Size Guide)
for (const openBtn of document.querySelectorAll("[data-mn-modal-open]")) {
  openBtn.addEventListener("click", (ev) => {
    ev.preventDefault();
    const sel = openBtn.getAttribute("data-mn-modal-open");
    if (!sel) return;
    const modal = document.getElementById(sel);
    if (!modal) return;
    // Populate reel fields if present
    const imgSrc = openBtn.getAttribute("data-reel-img");
    const title = openBtn.getAttribute("data-reel-title");
    const pTitle = openBtn.getAttribute("data-reel-ptitle");
    const pPrice = openBtn.getAttribute("data-reel-pprice");
    const pImg = openBtn.getAttribute("data-reel-pimg");
    const pUrl = openBtn.getAttribute("data-reel-purl");
    const pVid = openBtn.getAttribute("data-reel-pvid");
    if (imgSrc) modal.querySelector("[data-reel-target-img]")?.setAttribute("src", imgSrc);
    if (title) setText(modal.querySelector("[data-reel-target-title]"), title);
    if (pTitle) setText(modal.querySelector("[data-reel-target-ptitle]"), pTitle);
    if (pPrice) setText(modal.querySelector("[data-reel-target-pprice]"), pPrice);
    if (pImg) modal.querySelector("[data-reel-target-pimg]")?.setAttribute("src", pImg);
    if (pUrl) modal.querySelector("[data-reel-target-purl]")?.setAttribute("href", pUrl);
    const qBtn = modal.querySelector("[data-reel-target-quick]");
    if (qBtn && pVid) qBtn.setAttribute("data-od-quick-add", pVid);

    modal.removeAttribute("hidden");
    document.body.classList.add("mn-modal-open");
    eagerRevealHiddenImgs(modal);
  });
}

for (const closeBtn of document.querySelectorAll("[data-mn-modal-close]")) {
  closeBtn.addEventListener("click", () => closeAllModals());
}

for (const modal of document.querySelectorAll("[data-mn-modal]")) {
  modal.addEventListener("click", (ev) => {
    if (ev.target === modal) closeAllModals();
  });
}

// 13. Store Locator Interactive Filter & Pin Selector
for (const sl of document.querySelectorAll("[data-mn-stores]")) {
  const select = sl.querySelector("[data-mn-store-province]");
  const search = sl.querySelector("[data-mn-store-query]");
  const items = Array.from(sl.querySelectorAll("[data-mn-store-item]"));
  const pins = Array.from(sl.querySelectorAll("[data-mn-map-pin]"));
  const cardTitle = sl.querySelector("[data-mn-map-title]");
  const cardAddr = sl.querySelector("[data-mn-map-addr]");
  const cardHours = sl.querySelector("[data-mn-map-hours]");
  const cardPhone = sl.querySelector("[data-mn-map-phone]");

  const selectStore = (item) => {
    const id = item.getAttribute("data-store-id");
    items.forEach((it) => it.classList.toggle("is-active", it === item));
    pins.forEach((p) => p.classList.toggle("is-active", p.getAttribute("data-mn-map-pin") === id));
    setText(cardTitle, item.getAttribute("data-store-name"));
    setText(cardAddr, item.getAttribute("data-store-addr"));
    setText(cardHours, item.getAttribute("data-store-hours"));
    setText(cardPhone, item.getAttribute("data-store-phone"));
  };

  const applyFilter = () => {
    const prov = (select?.value || "").trim().toLowerCase();
    const q = (search?.value || "").trim().toLowerCase();
    let firstVisible = null;
    items.forEach((item) => {
      const iProv = (item.getAttribute("data-store-province") || "").toLowerCase();
      const iText = (item.textContent || "").toLowerCase();
      const match = (!prov || iProv === prov) && (!q || iText.includes(q));
      if (match) {
        item.removeAttribute("hidden");
        if (!firstVisible) firstVisible = item;
      } else {
        item.setAttribute("hidden", "");
      }
    });
    if (firstVisible && firstVisible.hasAttribute("hidden") === false) {
      const activeVisible = items.find((it) => it.classList.contains("is-active") && !it.hasAttribute("hidden"));
      if (!activeVisible) selectStore(firstVisible);
    }
  };

  items.forEach((it) => it.addEventListener("click", () => selectStore(it)));
  pins.forEach((pin) => {
    pin.addEventListener("click", () => {
      const target = items.find((it) => it.getAttribute("data-store-id") === pin.getAttribute("data-mn-map-pin"));
      if (target) {
        target.removeAttribute("hidden");
        selectStore(target);
      }
    });
  });
  select?.addEventListener("change", applyFilter);
  search?.addEventListener("input", applyFilter);
}

// 14. Article Font Size Selector
for (const sel of document.querySelectorAll("[data-mn-font-size]")) {
  const target = document.querySelector("[data-mn-article-prose]");
  if (!target) continue;
  sel.addEventListener("change", () => {
    target.style.setProperty("--mn-article-size", `${sel.value}px`);
  });
}

// 15. Localize Core English labels via HTML data attributes (no literal UI text in JS)
const crumbRoot = document.querySelector("[data-vi-home]");
if (crumbRoot) {
  const viHome = crumbRoot.getAttribute("data-vi-home");
  for (const homeLink of crumbRoot.querySelectorAll('a[href="/"]')) {
    if ((homeLink.textContent || "").trim().toLowerCase() === "home" && viHome) {
      setText(homeLink, viHome);
    }
  }
}

const searchRoot = document.querySelector("[data-vi-products]");
if (searchRoot) {
  const viProd = searchRoot.getAttribute("data-vi-products");
  if (viProd) {
    for (const facetLink of searchRoot.querySelectorAll(".od-search-facets a")) {
      const t = facetLink.textContent || "";
      if (/^\s*Products\s*\(/i.test(t)) {
        setText(facetLink, t.replace(/^\s*Products/i, viProd));
      }
    }
    for (const badge of searchRoot.querySelectorAll(".od-search-result-type")) {
      if ((badge.textContent || "").trim().toLowerCase() === "products") {
        setText(badge, viProd);
      }
    }
  }
}

if (window.matchMedia("(min-width: 1024px)").matches) {
  for (const d of document.querySelectorAll("[data-od-facets] details")) {
    d.setAttribute("open", "");
  }
} else {
  for (const d of document.querySelectorAll("[data-od-facets] details.mn-facet-drawer")) {
    d.removeAttribute("open");
  }
}

for (const sortSel of document.querySelectorAll("[data-mn-sort-select]")) {
  sortSel.addEventListener("change", () => {
    const form = sortSel.form || document.getElementById("mn-facets-form");
    if (form) form.submit();
  });
}

for (const fBtn of document.querySelectorAll("[data-mn-filter-toggle]")) {
  const drawerId = fBtn.getAttribute("aria-controls") || "mn-facet-drawer";
  const drawer = document.getElementById(drawerId);
  if (!drawer) continue;
  const syncBtn = () => fBtn.setAttribute("aria-expanded", drawer.hasAttribute("open") ? "true" : "false");
  syncBtn();
  fBtn.addEventListener("click", () => {
    if (drawer.hasAttribute("open")) drawer.removeAttribute("open");
    else drawer.setAttribute("open", "");
    syncBtn();
  });
  drawer.addEventListener("toggle", syncBtn);
}

// 16. Format ISO dates dd/mm/yyyy
for (const el of document.querySelectorAll("time")) {
  const raw = (el.textContent || "").trim();
  if (!/^\d{4}-\d{2}-\d{2}T/.test(raw)) continue;
  const dt = new Date(raw);
  if (Number.isNaN(dt.getTime())) continue;
  el.setAttribute("datetime", raw);
  setText(
    el,
    new Intl.DateTimeFormat("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(dt),
  );
}

// 17. Glue VND currency symbol ₫ to digits via NBSP
const glueCurrencyNodes = () => {
  for (const el of document.querySelectorAll(".tabular-nums, [data-od-price], .od-commerce-cart, .od-commerce-checkout, .od-commerce-product-buy-box, .mn-price-row")) {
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
