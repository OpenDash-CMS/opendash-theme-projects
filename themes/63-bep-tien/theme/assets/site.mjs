const initCategoryDropdowns = () => {
  const roots = document.querySelectorAll("[data-bt-cat-dropdown]");
  roots.forEach((root) => {
    const toggle = root.querySelector("[data-bt-cat-toggle]");
    const panel = root.querySelector("[data-bt-cat-panel]");
    if (!toggle || !panel) return;

    const setOpen = (open) => {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) {
        panel.removeAttribute("hidden");
      } else {
        panel.setAttribute("hidden", "");
      }
    };

    toggle.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = toggle.getAttribute("aria-expanded") === "true";
      setOpen(!isOpen);
    });

    document.addEventListener("click", (e) => {
      if (!root.contains(e.target)) {
        setOpen(false);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        document.querySelectorAll("details.od-menu-sub[open]").forEach((d) => {
          d.removeAttribute("open");
        });
      }
    });
  });
};

const initHeroSliders = () => {
  document.querySelectorAll("[data-bt-hero-slider]").forEach((slider) => {
    const slides = [...slider.querySelectorAll("[data-bt-slide-idx]")];
    const dots = [...slider.querySelectorAll("[data-bt-hero-dot]")];
    const prev = slider.querySelector("[data-bt-hero-prev]");
    const next = slider.querySelector("[data-bt-hero-next]");
    if (slides.length <= 1) return;

    let current = 0;
    const activate = (idx) => {
      current = (idx + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle("is-active", i === current));
      dots.forEach((d, i) => {
        d.classList.toggle("is-active", i === current);
        d.setAttribute("aria-pressed", i === current ? "true" : "false");
      });
    };

    prev?.addEventListener("click", () => activate(current - 1));
    next?.addEventListener("click", () => activate(current + 1));
    dots.forEach((dot, i) => {
      dot.addEventListener("click", () => activate(i));
    });
  });
};

const initFlashSlotsAndCountdown = () => {
  document.querySelectorAll("[data-bt-flash-head]").forEach((head) => {
    const slots = [...head.querySelectorAll("[data-bt-flash-slot]")];
    slots.forEach((slot) => {
      slot.addEventListener("click", () => {
        slots.forEach((s) => {
          const active = s === slot;
          s.classList.toggle("is-active", active);
          s.setAttribute("aria-pressed", active ? "true" : "false");
        });
      });
    });

    head.querySelectorAll("[data-bt-countdown]").forEach((box) => {
      let remaining = parseInt(box.getAttribute("data-bt-countdown") || "9704", 10);
      if (!Number.isFinite(remaining) || remaining <= 0) remaining = 9704;
      const hEl = box.querySelector("[data-cd-h]");
      const mEl = box.querySelector("[data-cd-m]");
      const sEl = box.querySelector("[data-cd-s]");

      const render = () => {
        const hrs = Math.floor(remaining / 3600);
        const mins = Math.floor((remaining % 3600) / 60);
        const secs = remaining % 60;
        if (hEl) hEl.textContent = String(hrs).padStart(2, "0");
        if (mEl) mEl.textContent = String(mins).padStart(2, "0");
        if (sEl) sEl.textContent = String(secs).padStart(2, "0");
      };

      render();
      window.setInterval(() => {
        remaining = remaining > 0 ? remaining - 1 : 9704;
        render();
      }, 1000);
    });
  });
};

const initEditorialCollapses = () => {
  document.querySelectorAll("[data-bt-collapse-root]").forEach((root) => {
    const btn = root.querySelector("[data-bt-collapse-btn]");
    const more = root.querySelector(".bt-shop-editorial-more");
    const lblMore = root.querySelector("[data-bt-label-more]");
    const lblLess = root.querySelector("[data-bt-label-less]");
    if (!btn || !more) return;
    btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") === "true";
      const nextOpen = !open;
      btn.setAttribute("aria-expanded", nextOpen ? "true" : "false");
      more.toggleAttribute("hidden", !nextOpen);
      if (lblMore) lblMore.toggleAttribute("hidden", nextOpen);
      if (lblLess) lblLess.toggleAttribute("hidden", !nextOpen);
    });
  });
};

const initStoreLocator = () => {
  document.querySelectorAll("[data-bt-locator]").forEach((root) => {
    const select = root.querySelector("[data-bt-province-select]");
    const resetBtn = root.querySelector("[data-bt-reset-province]");
    const items = [...root.querySelectorAll("[data-bt-store-btn]")];
    const cards = [...root.querySelectorAll("[data-bt-map-card]")];
    if (!items.length) return;

    const selectStore = (btn) => {
      const idx = btn.getAttribute("data-bt-store-btn");
      items.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", active ? "true" : "false");
      });
      cards.forEach((c) => {
        const match = c.getAttribute("data-bt-map-card") === idx;
        c.toggleAttribute("hidden", !match);
      });
    };

    const filterProvince = (prov) => {
      let firstVisible = null;
      items.forEach((btn) => {
        const match = !prov || btn.dataset.storeProvince === prov;
        btn.toggleAttribute("hidden", !match);
        if (match && !firstVisible) firstVisible = btn;
      });
      if (firstVisible) selectStore(firstVisible);
    };

    items.forEach((btn) => {
      btn.addEventListener("click", () => selectStore(btn));
    });
    select?.addEventListener("change", () => filterProvince(select.value));
    resetBtn?.addEventListener("click", () => {
      if (select) select.value = "";
      filterProvince("");
    });
  });
};

const initWarrantyCenters = () => {
  document.querySelectorAll("[data-bt-warranty]").forEach((root) => {
    const btns = [...root.querySelectorAll("[data-bt-brand-btn]")];
    const panels = [...root.querySelectorAll("[data-bt-warranty-panel]")];
    if (!btns.length) return;

    btns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = btn.getAttribute("data-bt-brand-btn");
        btns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", active ? "true" : "false");
        });
        panels.forEach((p) => {
          const match = p.getAttribute("data-bt-warranty-panel") === idx;
          p.toggleAttribute("hidden", !match);
        });
      });
    });
  });
};

const initEagerCarousels = () => {
  document
    .querySelectorAll(
      '[data-node-id="bt-single-related-list"] img[loading="lazy"], .bt-deal-grid-5 img[loading="lazy"], .bt-prod-related-card img[loading="lazy"], .bt-tax-suggest-grid img[loading="lazy"], .bt-prod-info-card img[loading="lazy"], .bt-shop-editorial img[loading="lazy"]'
    )
    .forEach((img) => {
      img.loading = "eager";
    });
};

const initProductDescToggle = () => {
  const card = document.querySelector(".bt-prod-info-card");
  const wrap = document.querySelector(".bt-prod-desc-toggle");
  const btn = wrap?.querySelector("a, button");
  if (!card || !btn) return;
  btn.addEventListener("click", (e) => {
    e.preventDefault();
    const expanded = card.classList.toggle("is-expanded");
    btn.textContent = expanded ? "Thu gọn" : "Xem thêm";
    btn.setAttribute("aria-expanded", expanded ? "true" : "false");
  });
};

const initProductReviewToggle = () => {
  const card = document.querySelector(".bt-prod-reviews-card");
  const reviews = card?.querySelector(".od-product-reviews");
  const form = reviews?.querySelector("form[data-od-review-form]");
  const wrap = card?.querySelector(".bt-prod-rev-toggle");
  const btn = wrap?.querySelector("a, button");
  if (!card || !reviews || !form || !wrap || !btn) return;

  form.hidden = true;
  card.classList.remove("is-review-form-open");
  btn.setAttribute("role", "button");
  btn.setAttribute("aria-expanded", "false");
  if (form.parentNode === reviews) {
    reviews.insertBefore(wrap, form);
  }

  btn.addEventListener("click", (e) => {
    e.preventDefault();
    const isOpen = card.classList.toggle("is-review-form-open");
    form.hidden = !isOpen;
    btn.setAttribute("aria-expanded", isOpen ? "true" : "false");
    if (isOpen) {
      form.querySelector('input[name="author_name"]')?.focus();
    }
  });
};

const initAll = () => {
  initEagerCarousels();
  initProductDescToggle();
  initProductReviewToggle();
  initCategoryDropdowns();
  initHeroSliders();
  initFlashSlotsAndCountdown();
  initEditorialCollapses();
  initStoreLocator();
  initWarrantyCenters();
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initAll);
} else {
  initAll();
}
