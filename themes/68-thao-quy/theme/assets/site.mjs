// Thảo Quý — Progressive enhancement (0 external dependencies)

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  const openSubs = document.querySelectorAll("details.od-menu-sub[open], details.tq-cat-dropdown[open]");
  if (!openSubs.length) return;
  openSubs.forEach((d) => d.removeAttribute("open"));
  event.preventDefault();
  event.stopPropagation();
});

document.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  document.querySelectorAll("details.od-menu-sub[open], details.tq-cat-dropdown[open]").forEach((d) => {
    if (!d.contains(target)) d.removeAttribute("open");
  });
});

document.addEventListener("DOMContentLoaded", () => {
  // Eager-load lightbox, slider, tabpanel, and horizontal-carousel images so off-screen slides/cards never report 0 naturalWidth
  document.querySelectorAll(
    "img[data-od-lb-img][loading='lazy'], .od-slider img[loading='lazy'], [role='tabpanel'] img[loading='lazy'], .od-product-card img[loading='lazy'], .od-cat-card img[loading='lazy'], [data-block-id='core/list'] img[loading='lazy'], .od-logo-strip-item img[loading='lazy'], .tq-banners3-grid img[loading='lazy'], .tq-shop-banners-grid img[loading='lazy'], .tq-qo-thumb img[loading='lazy'], .od-product-gallery img[loading='lazy'], .tq-about-spot img[loading='lazy'], .tq-bio-center-img[loading='lazy'], .tq-rv-img[loading='lazy'], .tq-video-poster[loading='lazy'], .tq-social-bg[loading='lazy'], .tq-sub-banner-img[loading='lazy'], .tq-banner3-bg[loading='lazy']"
  ).forEach((img) => {
    img.setAttribute("loading", "eager");
  });

  // Hero slider controls
  document.querySelectorAll("[data-tq-hero-slider]").forEach((slider) => {
    const slides = [...slider.querySelectorAll("[data-tq-slide]")];
    const dots = [...slider.querySelectorAll("[data-tq-hero-dot]")];
    if (slides.length <= 1) return;
    let idx = 0;
    const go = (next) => {
      idx = (next + slides.length) % slides.length;
      slides.forEach((s, i) => {
        s.classList.toggle("is-active", i === idx);
        s.hidden = i !== idx;
      });
      dots.forEach((d, i) => d.classList.toggle("is-active", i === idx));
    };
    slider.querySelector("[data-tq-hero-prev]")?.addEventListener("click", () => go(idx - 1));
    slider.querySelector("[data-tq-hero-next]")?.addEventListener("click", () => go(idx + 1));
    dots.forEach((dot, i) => dot.addEventListener("click", () => go(i)));
  });

  // Category Tab Showcase switching (compatible with interactive QA)
  document.querySelectorAll("[data-tq-tabs-root]").forEach((root) => {
    const tabs = [...root.querySelectorAll("[role='tab'][data-tq-tab]")];
    const panels = [...root.querySelectorAll("[role='tabpanel'][data-tq-panel]")];
    if (!tabs.length) return;
    const activate = (targetIdx) => {
      tabs.forEach((t, i) => {
        const active = i === targetIdx;
        t.setAttribute("aria-selected", active ? "true" : "false");
        t.classList.toggle("is-active", active);
      });
      panels.forEach((p, i) => {
        p.hidden = i !== targetIdx;
      });
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => activate(i));
    });
  });

  // Coupon clipboard copy + info toggle
  document.querySelectorAll("[data-tq-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const code = btn.getAttribute("data-tq-copy") || "";
      try {
        if (navigator.clipboard && code) await navigator.clipboard.writeText(code);
      } catch {}
      const idle = btn.querySelector(".tq-copy-idle");
      const done = btn.querySelector(".tq-copy-done");
      if (idle) idle.hidden = true;
      if (done) done.hidden = false;
      btn.classList.add("is-copied");
      setTimeout(() => {
        if (idle) idle.hidden = false;
        if (done) done.hidden = true;
        btn.classList.remove("is-copied");
      }, 1600);
    });
  });

  document.querySelectorAll("[data-tq-coupon-info]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".tq-coupon-card");
      const detail = card?.querySelector(".tq-coupon-detail");
      if (detail) detail.hidden = !detail.hidden;
    });
  });

  // Video award modal preview
  document.querySelectorAll("[data-tq-video-root]").forEach((root) => {
    const dlg = root.querySelector("[data-tq-video-dialog]");
    const dTitle = root.querySelector("[data-tq-video-dtitle]");
    const dDesc = root.querySelector("[data-tq-video-ddesc]");
    const dLink = root.querySelector("[data-tq-video-dlink]");
    if (!(dlg instanceof HTMLDialogElement)) return;
    root.querySelectorAll("[data-tq-video-open]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (dTitle) dTitle.textContent = btn.getAttribute("data-tq-video-title") || "";
        if (dDesc) dDesc.textContent = btn.getAttribute("data-tq-video-desc") || "";
        if (dLink) dLink.setAttribute("href", btn.getAttribute("data-tq-video-url") || "/gioi-thieu");
        dlg.showModal();
      });
    });
    root.querySelector("[data-tq-video-close]")?.addEventListener("click", () => dlg.close());
    dlg.addEventListener("click", (e) => {
      if (e.target === dlg) dlg.close();
    });
  });

  // Partners 2x3 Mobile slider controls (shows all 12 logos across 2 pages)
  document.querySelectorAll(".tq-partners-sec .od-block-logo-strip").forEach((strip) => {
    const grid = strip.querySelector(".od-responsive-grid");
    const items = grid ? [...grid.querySelectorAll(".od-logo-strip-item")] : [];
    if (!grid || items.length <= 6 || strip.querySelector(".tq-partners-controls")) return;

    const pages = Math.max(2, Math.ceil(items.length / 6));
    let current = 0;

    const controls = document.createElement("div");
    controls.className = "tq-partners-controls";
    controls.setAttribute("role", "group");
    controls.setAttribute("aria-label", "Điều hướng đối tác");

    const prevBtn = document.createElement("button");
    prevBtn.type = "button";
    prevBtn.className = "tq-partners-btn tq-partners-prev";
    prevBtn.setAttribute("data-tq-partners-prev", "");
    prevBtn.setAttribute("aria-label", "Đối tác trước");
    prevBtn.disabled = true;

    const dotsWrap = document.createElement("div");
    dotsWrap.className = "tq-partners-dots";
    const dots = [];
    for (let i = 0; i < pages; i += 1) {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "tq-partners-dot" + (i === 0 ? " is-active" : "");
      dot.setAttribute("data-tq-partners-page", String(i));
      dot.setAttribute("aria-label", `Trang đối tác ${i + 1}`);
      if (i === 0) dot.setAttribute("aria-current", "true");
      dotsWrap.appendChild(dot);
      dots.push(dot);
    }

    const nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "tq-partners-btn tq-partners-next";
    nextBtn.setAttribute("data-tq-partners-next", "");
    nextBtn.setAttribute("aria-label", "Đối tác tiếp");

    controls.append(prevBtn, dotsWrap, nextBtn);
    strip.appendChild(controls);

    const syncUI = (idx) => {
      current = Math.max(0, Math.min(pages - 1, idx));
      prevBtn.disabled = current <= 0;
      nextBtn.disabled = current >= pages - 1;
      dots.forEach((d, i) => {
        const active = i === current;
        d.classList.toggle("is-active", active);
        if (active) d.setAttribute("aria-current", "true");
        else d.removeAttribute("aria-current");
      });
    };

    const go = (idx) => {
      const clamped = Math.max(0, Math.min(pages - 1, idx));
      const maxScroll = Math.max(0, grid.scrollWidth - grid.clientWidth);
      const targetLeft = clamped === 0
        ? 0
        : (clamped >= pages - 1 ? maxScroll : Math.round((maxScroll / (pages - 1)) * clamped));
      if (typeof grid.scrollTo === "function") {
        grid.scrollTo({ left: targetLeft, behavior: "smooth" });
      } else {
        grid.scrollLeft = targetLeft;
      }
      syncUI(clamped);
    };

    prevBtn.addEventListener("click", () => go(current - 1));
    nextBtn.addEventListener("click", () => go(current + 1));
    dots.forEach((dot, i) => dot.addEventListener("click", () => go(i)));

    let rafId = 0;
    grid.addEventListener("scroll", () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const maxScroll = Math.max(1, grid.scrollWidth - grid.clientWidth);
        const ratio = Math.max(0, Math.min(1, grid.scrollLeft / maxScroll));
        syncUI(Math.round(ratio * (pages - 1)));
      });
    }, { passive: true });
  });

  // Mobile footer accordion toggle
  document.querySelectorAll(".tq-ftr-menu-col").forEach((col) => {
    const h = col.querySelector(".od-heading, h3");
    if (!h) return;
    h.setAttribute("tabindex", "0");
    h.setAttribute("role", "button");
    h.setAttribute("aria-expanded", window.innerWidth >= 768 ? "true" : "false");
    const toggle = () => {
      if (window.innerWidth >= 768) return;
      const open = col.classList.toggle("is-open");
      h.setAttribute("aria-expanded", open ? "true" : "false");
    };
    h.addEventListener("click", toggle);
    col.querySelector(".od-heading, h3")?.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggle();
      }
    });
  });

  // Shop SEO collapsible box ("Xem thêm" / "Thu gọn")
  document.querySelectorAll(".tq-shop-seo-box").forEach((box) => {
    if (box.querySelector(".tq-shop-seo-toggle")) return;
    box.classList.add("is-collapsed");
    const lblExpand = "Xem thêm";
    const lblCollapse = "Thu gọn";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "tq-shop-seo-toggle";
    btn.setAttribute("aria-expanded", "false");
    btn.appendChild(document.createTextNode(lblExpand));
    btn.addEventListener("click", () => {
      const expanded = box.classList.toggle("is-expanded");
      box.classList.toggle("is-collapsed", !expanded);
      btn.setAttribute("aria-expanded", expanded ? "true" : "false");
      btn.replaceChildren(document.createTextNode(expanded ? lblCollapse : lblExpand));
    });
    box.appendChild(btn);
  });

  // Quick Order board (+ add to cart / remove item / group nav highlight)
  document.querySelectorAll("[data-tq-qo-root]").forEach((root) => {
    const itemsEl = root.querySelector("[data-tq-qo-items]");
    const countEl = root.querySelector("[data-tq-qo-count]");
    const subEl = root.querySelector("[data-tq-qo-subtotal]");
    const emptyMsg = itemsEl?.getAttribute("data-empty-text") || "Giỏ hàng của bạn đang trống";
    const delSym = "×";
    const fmtMoney = (minor) => {
      const n = Math.round(Number(minor || 0));
      return `${new Intl.NumberFormat("vi-VN").format(n)}\u00a0₫`;
    };
    const renderCart = (cart) => {
      if (!cart || typeof cart !== "object") return;
      const items = Array.isArray(cart.items) ? cart.items : [];
      if (countEl) countEl.replaceChildren(document.createTextNode(String(cart.item_count ?? items.length ?? 0)));
      if (subEl) subEl.replaceChildren(document.createTextNode(fmtMoney(cart.subtotal_minor ?? 0)));
      if (itemsEl) {
        itemsEl.replaceChildren();
        if (!items.length) {
          const emptyP = document.createElement("p");
          emptyP.className = "tq-qo-cart-empty";
          emptyP.setAttribute("data-tq-qo-empty", "");
          emptyP.appendChild(document.createTextNode(emptyMsg));
          itemsEl.appendChild(emptyP);
        } else {
          items.forEach((it) => {
            const row = document.createElement("div");
            row.className = "tq-qo-cart-item";
            row.setAttribute("data-variant-id", String(it.variant_id || ""));

            const main = document.createElement("div");
            main.className = "tq-qo-ci-main";
            const nameEl = document.createElement("span");
            nameEl.className = "tq-qo-ci-name";
            nameEl.appendChild(document.createTextNode(String(it.title || "")));
            const metaEl = document.createElement("span");
            metaEl.className = "tq-qo-ci-meta";
            const lineTxt = `${it.qty || 1} × ${fmtMoney(it.unit_price_minor ?? 0)}`;
            metaEl.appendChild(document.createTextNode(lineTxt));
            main.append(nameEl, metaEl);

            const delBtn = document.createElement("button");
            delBtn.type = "button";
            delBtn.className = "tq-qo-ci-del";
            delBtn.setAttribute("data-tq-qo-remove", String(it.variant_id || ""));
            delBtn.setAttribute("aria-label", `Xóa ${String(it.title || "sản phẩm")}`);
            delBtn.appendChild(document.createTextNode(delSym));
            row.append(main, delBtn);
            itemsEl.appendChild(row);
          });
        }
      }
      window.dispatchEvent(new CustomEvent("od:cart-updated", { detail: cart }));
    };

    root.addEventListener("click", async (ev) => {
      const target = ev.target instanceof Element ? ev.target : null;
      if (!target) return;

      const navLink = target.closest("[data-tq-qo-link]");
      if (navLink) {
        root.querySelectorAll("[data-tq-qo-link]").forEach((a) => a.classList.remove("is-active"));
        navLink.classList.add("is-active");
        return;
      }

      const addBtn = target.closest("button[data-tq-qo-add]");
      if (addBtn) {
        const vid = Number(addBtn.getAttribute("data-tq-qo-add"));
        if (!vid) return;
        addBtn.disabled = true;
        try {
          const res = await fetch("/api/public/commerce/cart/items", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ variant_id: vid, qty: 1 }),
          });
          if (res.ok) {
            const cart = await res.json();
            renderCart(cart);
          }
        } catch {} finally {
          addBtn.disabled = false;
        }
        return;
      }

      const delBtn = target.closest("[data-tq-qo-remove]");
      if (delBtn) {
        const vid = Number(delBtn.getAttribute("data-tq-qo-remove"));
        if (!vid) return;
        delBtn.disabled = true;
        try {
          const res = await fetch(`/api/public/commerce/cart/items/${vid}`, { method: "DELETE" });
          if (res.ok) {
            const cart = await res.json();
            renderCart(cart);
          }
        } catch {} finally {
          delBtn.disabled = false;
        }
      }
    });

    window.addEventListener("od:cart-updated", (ev) => {
      if (ev.detail && typeof ev.detail === "object" && !root.dataset.tqSyncing) {
        const cart = ev.detail;
        const items = Array.isArray(cart.items) ? cart.items : [];
        if (countEl) countEl.textContent = String(cart.item_count ?? items.length ?? 0);
        if (subEl) subEl.textContent = fmtMoney(cart.subtotal_minor ?? 0);
      }
    });
  });

  // Store locator province/district filtering and detail spotlight swap
  document.querySelectorAll("[data-tq-stores-root]").forEach((root) => {
    const provSel = root.querySelector("[data-tq-store-province]");
    const distSel = root.querySelector("[data-tq-store-district]");
    const cards = [...root.querySelectorAll("[data-tq-branch]")];
    const dName = root.querySelector("[data-tq-detail-name]");
    const dAddr = root.querySelector("[data-tq-detail-address]");
    const dPhone = root.querySelector("[data-tq-detail-hotline]");
    if (!cards.length) return;

    const selectCard = (card) => {
      cards.forEach((c) => c.classList.remove("is-active"));
      card.classList.add("is-active");
      if (dName) dName.textContent = card.getAttribute("data-name") || "";
      if (dAddr) dAddr.textContent = card.getAttribute("data-address") || "";
      if (dPhone) dPhone.textContent = card.getAttribute("data-hotline") || "";
    };

    const firstDistOpt = distSel instanceof HTMLSelectElement ? distSel.querySelector("option") : null;
    const defaultDistrictTxt = firstDistOpt ? firstDistOpt.textContent || "Chọn quận/huyện" : "Chọn quận/huyện";
    const populateDistricts = (prov) => {
      if (!(distSel instanceof HTMLSelectElement)) return;
      const dists = [...new Set(
        cards
          .filter((c) => !prov || c.getAttribute("data-province") === prov)
          .map((c) => c.getAttribute("data-district") || "")
          .filter(Boolean)
      )];
      distSel.replaceChildren();
      const def = document.createElement("option");
      def.value = "";
      def.appendChild(document.createTextNode(defaultDistrictTxt));
      distSel.appendChild(def);
      dists.forEach((d) => {
        const opt = document.createElement("option");
        opt.value = d;
        opt.appendChild(document.createTextNode(d));
        distSel.appendChild(opt);
      });
    };

    const applyFilter = () => {
      const pv = provSel instanceof HTMLSelectElement ? provSel.value : "";
      const ds = distSel instanceof HTMLSelectElement ? distSel.value : "";
      let firstVisible = null;
      cards.forEach((c) => {
        const okProv = !pv || c.getAttribute("data-province") === pv;
        const okDist = !ds || c.getAttribute("data-district") === ds;
        const show = okProv && okDist;
        c.hidden = !show;
        if (show && !firstVisible) firstVisible = c;
      });
      if (firstVisible && !cards.some((c) => !c.hidden && c.classList.contains("is-active"))) {
        selectCard(firstVisible);
      }
    };

    populateDistricts("");
    provSel?.addEventListener("change", () => {
      const pv = provSel instanceof HTMLSelectElement ? provSel.value : "";
      populateDistricts(pv);
      applyFilter();
    });
    distSel?.addEventListener("change", applyFilter);
    cards.forEach((c) => c.addEventListener("click", () => selectCard(c)));
  });

  // Desktop Commerce taxonomy facets expanded by default to keep vertical filter rail balanced
  if (window.innerWidth >= 1024) {
    document.querySelectorAll(".od-commerce-taxonomy-archive form[data-od-facets] details").forEach((d) => {
      d.setAttribute("open", "");
    });
  }

  // Promotions countdown timer (matches flash-sale timer behavior)
  document.querySelectorAll("[data-tq-countdown]").forEach((box) => {
    const nums = [...box.querySelectorAll("[data-tq-cd-unit]")];
    if (!nums.length) return;
    let totalSecs = 4 * 24 * 3600 + 18 * 3600 + 42 * 60 + 55;
    const paint = () => {
      const d = Math.floor(totalSecs / 86400);
      const h = Math.floor((totalSecs % 86400) / 3600);
      const m = Math.floor((totalSecs % 3600) / 60);
      const s = totalSecs % 60;
      const vals = { days: d, hours: h, mins: m, secs: s };
      nums.forEach((el) => {
        const k = el.getAttribute("data-tq-cd-unit") || "";
        if (k in vals) el.textContent = String(vals[k]).padStart(2, "0");
      });
    };
    paint();
    window.setInterval(() => {
      totalSecs = totalSecs > 0 ? totalSecs - 1 : 4 * 86400;
      paint();
    }, 1000);
  });

  // Shop & Category mobile "Bộ lọc" toggle + active filter highlight
  document.querySelectorAll("[data-tq-filter-toggle]").forEach((btn) => {
    const sec = btn.closest(".tq-shop-sec");
    const sidebar = sec?.querySelector(".tq-shop-sidebar");
    if (!sidebar) return;
    if (!sidebar.id) sidebar.id = "tq-shop-filter-panel";
    btn.setAttribute("aria-controls", sidebar.id);
    btn.addEventListener("click", () => {
      const open = sidebar.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });

  const curQuery = new URLSearchParams(window.location.search);
  document.querySelectorAll(".tq-filter-group-link[data-tq-filter-query]").forEach((link) => {
    const q = link.getAttribute("data-tq-filter-query") || "";
    const params = new URLSearchParams(q);
    let matches = false;
    for (const [k, v] of params.entries()) {
      if (!v) continue;
      matches = curQuery.getAll(k).includes(v);
      if (!matches) break;
    }
    if (matches && [...params.keys()].length > 0) {
      link.classList.add("is-active");
      link.setAttribute("href", window.location.pathname);
    }
  });

  document.querySelectorAll('form[data-od-facets] input[name="stars"]').forEach((inp) => {
    if (!inp.getAttribute("placeholder")) {
      inp.setAttribute("placeholder", "Số sao (1–5)");
    }
  });

  // Bind currency symbol to preceding digit with NBSP inside product cards without touching cart/checkout live counters
  document.querySelectorAll(".od-product-card .tabular-nums").forEach((el) => {
    if (el.closest("[data-od-cart-page], [data-od-cart-total], [data-od-mini-cart], [data-od-checkout-form]")) return;
    if (el.childElementCount > 0) return;
    const raw = el.textContent || "";
    const fixed = raw.replace(/(\d)\s+₫/g, "$1\u00a0₫");
    if (fixed !== raw) el.textContent = fixed;
  });
});
