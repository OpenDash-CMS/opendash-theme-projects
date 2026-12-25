// Progressive enhancement for Sắc Tường theme

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  const openSubs = document.querySelectorAll("details.od-menu-sub[open]");
  if (!openSubs.length) return;
  openSubs.forEach((d) => d.removeAttribute("open"));
  event.preventDefault();
  event.stopPropagation();
});

document.addEventListener("click", (event) => {
  const openSubs = document.querySelectorAll("details.od-menu-sub[open]");
  openSubs.forEach((d) => {
    if (!d.contains(event.target)) {
      d.removeAttribute("open");
    }
  });
});

// Eager-load closed lightbox images so lazy loading never reports naturalWidth === 0
document.querySelectorAll('main img[loading="lazy"], img[data-od-lb-img][loading="lazy"]').forEach((img) => {
  img.setAttribute("loading", "eager");
});

// Interactive Paint Volume Calculator
function updatePaintCalculator(root) {
  const areaInput = root.querySelector("[data-st-calc-area]");
  const coatsInput = root.querySelector("[data-st-calc-coats]");
  const areaMirror = root.querySelector("[data-st-calc-area-mirror]");
  const coatsMirror = root.querySelector("[data-st-calc-coats-mirror]");
  const specOut = root.querySelector("[data-st-calc-spec]");
  const totalOut = root.querySelector("[data-st-calc-total]");
  if (!areaInput || !coatsInput || !specOut || !totalOut) return;

  const coverage = Math.max(1, parseFloat(root.dataset.coverage || "12.63"));
  const area = Math.max(1, Math.min(10000, parseFloat(areaInput.value) || 120));
  const coats = Math.max(1, Math.min(10, parseInt(coatsInput.value, 10) || 2));

  if (areaMirror) areaMirror.value = String(area);
  if (coatsMirror) coatsMirror.value = String(coats);

  const liters = Math.max(1, Math.round((area * coats) / coverage));
  let rem = liters;
  const c18 = Math.floor(rem / 18);
  rem -= c18 * 18;
  const c5 = Math.floor(rem / 5);
  rem -= c5 * 5;
  const c1 = rem;

  const parts = [];
  if (c18 > 0) parts.push(`${c18} x 18L`);
  if (c5 > 0) parts.push(`${c5} x 5L`);
  if (c1 > 0 || parts.length === 0) parts.push(`${Math.max(c1, parts.length ? 0 : 1)} x 1L`);

  specOut.value = parts.join(" + ");
  totalOut.value = `${liters}L`;
}

document.querySelectorAll("[data-st-calc]").forEach((root) => {
  const areaInput = root.querySelector("[data-st-calc-area]");
  const coatsInput = root.querySelector("[data-st-calc-coats]");

  root.querySelectorAll("[data-st-step]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-st-target");
      const delta = parseInt(btn.getAttribute("data-st-step") || "0", 10);
      const input = target === "coats" ? coatsInput : areaInput;
      if (!input) return;
      const min = target === "coats" ? 1 : 5;
      const max = target === "coats" ? 10 : 10000;
      const cur = parseInt(input.value || "0", 10) || min;
      input.value = String(Math.max(min, Math.min(max, cur + delta)));
      updatePaintCalculator(root);
    });
  });

  [areaInput, coatsInput].forEach((input) => {
    if (input) {
      input.addEventListener("input", () => updatePaintCalculator(root));
      input.addEventListener("change", () => updatePaintCalculator(root));
    }
  });

  updatePaintCalculator(root);
});

// Color Palette Filter Pills (for /bang-mau)
document.querySelectorAll("[data-st-palette-root]").forEach((root) => {
  const buttons = root.querySelectorAll("[data-st-palette-filter]");
  const items = root.querySelectorAll("[data-st-palette-group]");
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const group = btn.getAttribute("data-st-palette-filter") || "all";
      buttons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", active ? "true" : "false");
      });
      items.forEach((item) => {
        const match = group === "all" || item.getAttribute("data-st-palette-group") === group;
        item.toggleAttribute("hidden", !match);
      });
    });
  });
});

// Technical Docs Filter Tabs (for /tai-lieu-ky-thuat)
document.querySelectorAll("[data-st-docs-root]").forEach((root) => {
  const buttons = root.querySelectorAll("[data-st-docs-filter]");
  const rows = root.querySelectorAll("[data-st-doc-cat]");
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.getAttribute("data-st-docs-filter") || "all";
      buttons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", active ? "true" : "false");
      });
      rows.forEach((row) => {
        const match = cat === "all" || row.getAttribute("data-st-doc-cat") === cat;
        row.toggleAttribute("hidden", !match);
      });
    });
  });
});

// Mobile Footer Accordion (collapse menu groups by default below 768px)
document.querySelectorAll(".st-footer-menu-col h3").forEach((heading) => {
  heading.setAttribute("role", "button");
  heading.setAttribute("tabindex", "0");
  heading.setAttribute("aria-expanded", "false");
  const toggleCol = () => {
    if (window.innerWidth >= 768) return;
    const col = heading.closest(".st-footer-menu-col");
    if (!col) return;
    const isOpen = col.classList.toggle("is-open");
    heading.setAttribute("aria-expanded", isOpen ? "true" : "false");
  };
  heading.addEventListener("click", toggleCol);
  heading.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      toggleCol();
    }
  });
});
// Color Palette Pagination (24 swatches/page with < 1 2 > controls on /bang-mau)
document.querySelectorAll("[data-st-swatch-pager]").forEach((root) => {
  const cards = [...root.querySelectorAll("[data-st-swatch-page]")];
  const goButtons = [...root.querySelectorAll("[data-st-swatch-go]")];
  const prevBtn = root.querySelector('[data-st-swatch-nav="prev"]');
  const nextBtn = root.querySelector('[data-st-swatch-nav="next"]');
  const maxPage = Math.max(1, ...cards.map((c) => parseInt(c.getAttribute("data-st-swatch-page") || "1", 10)));
  let current = 1;

  const setPage = (page) => {
    current = Math.max(1, Math.min(maxPage, page));
    cards.forEach((c) => {
      const p = parseInt(c.getAttribute("data-st-swatch-page") || "1", 10);
      c.toggleAttribute("hidden", p !== current);
    });
    goButtons.forEach((btn) => {
      const active = parseInt(btn.getAttribute("data-st-swatch-go") || "1", 10) === current;
      btn.classList.toggle("is-active", active);
      if (active) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    });
    if (prevBtn) prevBtn.disabled = current <= 1;
    if (nextBtn) nextBtn.disabled = current >= maxPage;
  };

  goButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      setPage(parseInt(btn.getAttribute("data-st-swatch-go") || "1", 10));
    });
  });
  if (prevBtn) prevBtn.addEventListener("click", () => setPage(current - 1));
  if (nextBtn) nextBtn.addEventListener("click", () => setPage(current + 1));
  setPage(1);
});

// Interactive Space Picker syncing with Tư vấn màu contact form select
document.querySelectorAll("[data-st-space-picker]").forEach((picker) => {
  const tiles = [...picker.querySelectorAll("[data-st-room]")];
  const formWrap = picker.closest(".od-row, .st-main") || document;
  const selectEl = formWrap.querySelector(".builder-contact-form select");

  tiles.forEach((tile) => {
    tile.addEventListener("click", () => {
      const label = tile.getAttribute("data-st-room") || "";
      tiles.forEach((t) => {
        const active = t === tile;
        t.classList.toggle("is-selected", active);
        t.setAttribute("aria-pressed", active ? "true" : "false");
      });
      if (selectEl && label) {
        const match = [...selectEl.querySelectorAll("option")].find((o) => o.text.trim() === label || o.value.trim() === label);
        if (match) {
          selectEl.value = match.value;
          selectEl.dispatchEvent(new Event("change", { bubbles: true }));
        }
      }
    });
  });
});

// Product Reviews: collapse form under toggle button by default to preserve clean vertical rhythm
document.querySelectorAll("[data-od-reviews] form[data-od-review-form]").forEach((form) => {
  const wrap = form.closest("[data-od-reviews]");
  if (!wrap || wrap.querySelector("[data-st-toggle-review-form]")) return;
  form.setAttribute("hidden", "");
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "st-review-toggle-btn";
  btn.setAttribute("data-st-toggle-review-form", "");
  btn.setAttribute("aria-expanded", "false");
  btn.setAttribute("aria-label", "Gửi đánh giá của bạn");
  btn.addEventListener("click", () => {
    const isHidden = form.hasAttribute("hidden");
    form.toggleAttribute("hidden", !isHidden);
    btn.setAttribute("aria-expanded", isHidden ? "true" : "false");
  });
  form.parentElement.insertBefore(btn, form);
});

// Article Comment Box progressive confirmation
document.querySelectorAll("[data-st-comment-form]").forEach((form) => {
  const msg = form.querySelector("[data-st-comment-msg]");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (msg) {
      msg.removeAttribute("hidden");
    }
    form.reset();
  });
});

// Shop Sort Bar & Sidebar Facet Polish
document.querySelectorAll(".st-shop-main form[data-od-facets]").forEach((sortForm) => {
  const sel = sortForm.querySelector('select[name="sort"]');
  if (!sel || sortForm.querySelector(".st-sort-tabs")) return;
  sortForm.classList.add("st-sort-form-enhanced");
  const tabs = document.createElement("div");
  tabs.className = "st-sort-tabs";
  const countEl = document.createElement("span");
  countEl.className = "st-sort-count";
  const gridCards = document.querySelectorAll(".st-shop-main .od-product-card").length;
  countEl.setAttribute("data-count-label", gridCards ? `Hiển thị ${gridCards} sản phẩm nổi bật` : "Tất cả sản phẩm");
  tabs.appendChild(countEl);
  const pillsWrap = document.createElement("div");
  pillsWrap.className = "st-sort-pills";
  sel.querySelectorAll("option").forEach((opt) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "st-sort-pill" + (opt.selected ? " is-active" : "");
    btn.setAttribute("data-pill-label", opt.textContent.trim());
    btn.setAttribute("aria-label", opt.textContent.trim());
    btn.addEventListener("click", () => {
      sel.value = opt.value;
      sortForm.requestSubmit ? sortForm.requestSubmit() : sortForm.submit();
    });
    pillsWrap.appendChild(btn);
  });
  tabs.appendChild(pillsWrap);
  sortForm.prepend(tabs);
  sel.addEventListener("change", () => {
    sortForm.requestSubmit ? sortForm.requestSubmit() : sortForm.submit();
  });
});

document.querySelectorAll(".st-shop-sidebar .od-commerce-facets").forEach((facetForm) => {
  const details = facetForm.querySelector("details");
  if (details && window.innerWidth < 768) {
    details.removeAttribute("open");
  }
  const starInput = facetForm.querySelector('input[name="stars"]');
  if (starInput) {
    starInput.placeholder = "1–5 ★";
  }
});
