function formatVnd(amount) {
  const n = Math.max(0, Math.round(Number(amount) || 0));
  if (!n) return "0₫";
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "₫";
}

function initMenus() {
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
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
}

function initTabs() {
  document.querySelectorAll("[data-dv-tabs]").forEach((root) => {
    const tablist = root.querySelector('[role="tablist"]');
    if (!tablist) return;
    const tabs = [...tablist.querySelectorAll('[role="tab"]')];
    const panels = [...root.querySelectorAll('[role="tabpanel"]')];
    if (!tabs.length || !panels.length) return;

    const activate = (tab) => {
      const targetId = tab.getAttribute("aria-controls");
      tabs.forEach((btn) => {
        const active = btn === tab;
        btn.setAttribute("aria-selected", active ? "true" : "false");
        btn.classList.toggle("is-active", active);
      });
      panels.forEach((panel) => {
        const match = targetId ? panel.id === targetId : panels.indexOf(panel) === tabs.indexOf(tab);
        panel.hidden = !match;
      });
    };

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => activate(tab));
    });
  });
}

function initTourArchive() {
  const archive = document.querySelector("[data-dv-tour-archive]");
  if (!archive) return;
  const listEl = archive.querySelector("[data-dv-tour-list]");
  if (!listEl) return;

  const cards = [...listEl.querySelectorAll(".dv-tour-row-card")];
  const sortSelect = archive.querySelector("[data-dv-sort]");
  const viewBtns = [...archive.querySelectorAll("[data-dv-view]")];
  const statusBar = archive.querySelector("[data-dv-filter-status]");
  const statusText = archive.querySelector("[data-dv-filter-text]");
  const statusCount = archive.querySelector("[data-dv-filter-count]");
  const resetBtn = archive.querySelector("[data-dv-reset-filter]");
  const priceInputs = [...document.querySelectorAll('[data-dv-price-filter] input[type="radio"]')];

  const params = new URLSearchParams(window.location.search);
  let activeQ = (params.get("q") || "").trim().toLowerCase();
  let activeFrom = (params.get("from") || "").trim().toLowerCase();
  let activeTo = (params.get("to") || "").trim().toLowerCase();
  let activePriceRange = "";

  const applyFilter = () => {
    let visibleCount = 0;
    let minP = 0;
    let maxP = Infinity;
    if (activePriceRange && activePriceRange.includes("-")) {
      const [lo, hi] = activePriceRange.split("-").map(Number);
      minP = Number.isFinite(lo) ? lo : 0;
      maxP = Number.isFinite(hi) ? hi : Infinity;
    }

    cards.forEach((card) => {
      const fromVal = (card.dataset.from || "").toLowerCase();
      const toVal = (card.dataset.to || "").toLowerCase();
      const titleVal = (card.dataset.title || "").toLowerCase();
      const priceVal = Number(card.dataset.price || 0);

      const okQ = !activeQ || titleVal.includes(activeQ) || toVal.includes(activeQ) || fromVal.includes(activeQ);
      const okFrom = !activeFrom || fromVal.includes(activeFrom);
      const okTo = !activeTo || toVal.includes(activeTo) || titleVal.includes(activeTo);
      const okPrice = !activePriceRange || (priceVal >= minP && priceVal <= maxP);
      const show = okQ && okFrom && okTo && okPrice;
      card.hidden = !show;
      if (show) visibleCount += 1;
    });

    if (statusBar && statusText) {
      const hasAny = Boolean(activeQ || activeFrom || activeTo || activePriceRange);
      statusBar.hidden = !hasAny;
      if (hasAny && statusCount) {
        statusCount.textContent = String(visibleCount);
      }
    }
  };

  if (sortSelect) {
    sortSelect.addEventListener("change", () => {
      const mode = sortSelect.value;
      const sorted = [...cards].sort((a, b) => {
        if (mode === "price-asc") return Number(a.dataset.price || 0) - Number(b.dataset.price || 0);
        if (mode === "price-desc") return Number(b.dataset.price || 0) - Number(a.dataset.price || 0);
        if (mode === "title-asc") return (a.dataset.title || "").localeCompare(b.dataset.title || "", "vi");
        return 0;
      });
      sorted.forEach((c) => listEl.appendChild(c));
    });
  }

  viewBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.dataset.dvView;
      viewBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", active ? "true" : "false");
      });
      listEl.classList.toggle("is-list", mode === "list");
      listEl.classList.toggle("is-grid", mode === "grid");
    });
  });

  priceInputs.forEach((inp) => {
    inp.addEventListener("change", () => {
      activePriceRange = inp.value;
      applyFilter();
    });
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      activeQ = "";
      activeFrom = "";
      activeTo = "";
      activePriceRange = "";
      priceInputs.forEach((inp) => {
        inp.checked = inp.value === "";
      });
      applyFilter();
    });
  }

  if (activeQ || activeFrom || activeTo) {
    applyFilter();
  }
}

function initTourDetail() {
  const gallery = document.querySelector("[data-dv-gallery]");
  if (gallery) {
    const mainImg = gallery.querySelector(".dv-tour-main-img");
    const thumbs = [...gallery.querySelectorAll("[data-dv-thumb]")];
    thumbs.forEach((btn) => {
      btn.addEventListener("click", () => {
        const url = btn.dataset.dvThumb;
        if (mainImg && url) {
          mainImg.src = url;
          mainImg.removeAttribute("srcset");
        }
        thumbs.forEach((t) => t.classList.toggle("is-active", t === btn));
      });
    });
  }

  const estimator = document.querySelector("[data-dv-estimator]");
  if (estimator) {
    const unit = Number(estimator.dataset.unitPrice || 0);
    const counts = { adult: 1, child: 0, infant: 0 };
    const rates = { adult: 1, child: 0.75, infant: 0.1 };

    const updateTotals = () => {
      let grand = 0;
      Object.keys(counts).forEach((key) => {
        const cntEl = estimator.querySelector(`[data-dv-count="${key}"]`);
        const lineEl = estimator.querySelector(`[data-dv-line-total="${key}"]`);
        const sub = Math.round(unit * rates[key] * counts[key]);
        grand += sub;
        if (cntEl) cntEl.textContent = String(counts[key]);
        if (lineEl) lineEl.textContent = formatVnd(sub);
      });
      const grandEl = estimator.querySelector("[data-dv-grand-total]");
      if (grandEl) grandEl.textContent = formatVnd(grand);
    };

    estimator.querySelectorAll("[data-dv-qty]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.dvQty;
        const delta = Number(btn.dataset.delta || 0);
        if (!(key in counts)) return;
        const minVal = key === "adult" ? 1 : 0;
        counts[key] = Math.max(minVal, Math.min(20, counts[key] + delta));
        updateTotals();
      });
    });
  }
}

function initMobileFooterAccordion() {
  const cols = [...document.querySelectorAll(".dv-footer-main-row .dv-footer-col")];
  if (cols.length < 4) return;
  const colTargets = cols.slice(1).map((col) => {
    const title = col.querySelector(":scope > .dv-footer-col-title");
    const bodies = [...col.children].filter((ch) => !ch.classList.contains("dv-footer-col-title"));
    // Inside col 4, exclude sub-groups so each sub-group toggles independently on mobile
    const directBodies = col.querySelector(".dv-footer-badges-block")
      ? [...col.querySelectorAll(":scope > .od-social-follow, .dv-footer-badges-block > .dv-social-icons")]
      : bodies;
    return { col, title, bodies: directBodies };
  }).filter((item) => item.title && item.bodies.length > 0);

  const subTargets = [...document.querySelectorAll(".dv-footer-sub-group")].map((grp) => {
    const title = grp.querySelector(".dv-footer-col-title");
    const bodies = [...grp.children].filter((ch) => !ch.classList.contains("dv-footer-col-title"));
    return { col: grp, title, bodies };
  }).filter((item) => item.title && item.bodies.length > 0);

  const targets = [...colTargets, ...subTargets];

  const mq = window.matchMedia("(max-width: 767px)");
  const syncMode = () => {
    const isMob = mq.matches;
    targets.forEach(({ col, title, bodies }) => {
      if (!isMob) {
        col.removeAttribute("data-dv-acc-open");
        title.removeAttribute("aria-expanded");
        bodies.forEach((b) => { b.hidden = false; });
      } else if (!title.hasAttribute("aria-expanded")) {
        col.setAttribute("data-dv-acc-open", "0");
        title.setAttribute("aria-expanded", "false");
        bodies.forEach((b) => { b.hidden = true; });
      }
    });
  };

  targets.forEach(({ col, title, bodies }) => {
    title.addEventListener("click", () => {
      if (!mq.matches) return;
      const open = col.getAttribute("data-dv-acc-open") === "1";
      const next = !open;
      col.setAttribute("data-dv-acc-open", next ? "1" : "0");
      title.setAttribute("aria-expanded", next ? "true" : "false");
      bodies.forEach((b) => { b.hidden = !next; });
    });
  });

  syncMode();
  if (typeof mq.addEventListener === "function") {
    mq.addEventListener("change", syncMode);
  }
}

function wrapProseTables() {
  document
    .querySelectorAll(".dv-page-prose table, .dv-article-prose table, .dv-tour-prose table, .dv-page-section table")
    .forEach((tbl) => {
      if (tbl.closest(".dv-table-wrap")) return;
      const wrap = document.createElement("div");
      wrap.className = "dv-table-wrap";
      tbl.parentNode?.insertBefore(wrap, tbl);
      wrap.appendChild(tbl);
    });
}

function initTourCarousels() {
  document.querySelectorAll("[data-dv-carousel]").forEach((wrap) => {
    const track = wrap.querySelector("[data-dv-carousel-track]");
    const prevBtn = wrap.querySelector("[data-dv-carousel-prev]");
    const nextBtn = wrap.querySelector("[data-dv-carousel-next]");
    if (!track) return;

    const slide = (dir) => {
      const canScroll = track.scrollWidth > track.clientWidth + 8;
      if (canScroll) {
        const firstCard = track.firstElementChild;
        const step = firstCard ? firstCard.getBoundingClientRect().width + 12 : 240;
        if (dir > 0 && track.scrollLeft + track.clientWidth >= track.scrollWidth - 8) {
          track.scrollTo({ left: 0, behavior: "smooth" });
        } else if (dir < 0 && track.scrollLeft <= 4) {
          track.scrollTo({ left: track.scrollWidth, behavior: "smooth" });
        } else {
          track.scrollBy({ left: dir * step, behavior: "smooth" });
        }
        return;
      }
      const items = [...track.children];
      if (items.length <= 1) return;
      if (dir > 0) {
        track.appendChild(items[0]);
      } else {
        track.insertBefore(items[items.length - 1], items[0]);
      }
    };

    if (prevBtn) prevBtn.addEventListener("click", () => slide(-1));
    if (nextBtn) nextBtn.addEventListener("click", () => slide(1));
  });
}

function initTestimonialCarousel() {
  document.querySelectorAll(".dv-testimonials-row").forEach((row) => {
    const cols = [...row.children].filter((el) => el.querySelector(".dv-testimonial-card"));
    if (cols.length < 3) return;
    const parent = row.parentElement;
    if (!parent || parent.querySelector(".dv-testi-carousel-wrap")) return;

    const wrap = document.createElement("div");
    wrap.className = "dv-testi-carousel-wrap";
    parent.insertBefore(wrap, row);
    wrap.appendChild(row);
    row.classList.add("is-js-init");

    const makeArrow = (cls, label, d) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `dv-carousel-btn dv-testi-btn ${cls}`;
      btn.setAttribute("aria-label", label);
      const ns = "http://www.w3.org/2000/svg";
      const svg = document.createElementNS(ns, "svg");
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("width", "16");
      svg.setAttribute("height", "16");
      svg.setAttribute("fill", "none");
      svg.setAttribute("stroke", "currentColor");
      svg.setAttribute("stroke-width", "2.2");
      svg.setAttribute("aria-hidden", "true");
      const path = document.createElementNS(ns, "path");
      path.setAttribute("d", d);
      svg.appendChild(path);
      btn.appendChild(svg);
      return btn;
    };

    const prevBtn = makeArrow("dv-testi-prev", "Đánh giá trước", "m15 18-6-6 6-6");
    const nextBtn = makeArrow("dv-testi-next", "Đánh giá tiếp", "m9 18 6-6-6-6");
    wrap.appendChild(prevBtn);
    wrap.appendChild(nextBtn);

    let activeIdx = cols.findIndex((c) => c.querySelector(".dv-testimonial-featured"));
    if (activeIdx < 0) activeIdx = 1;

    const sync = () => {
      const total = cols.length;
      const prevIdx = (activeIdx - 1 + total) % total;
      const nextIdx = (activeIdx + 1) % total;
      cols.forEach((col, i) => {
        col.classList.remove("is-testi-center", "is-testi-prev", "is-testi-next", "is-testi-hidden");
        const card = col.querySelector(".dv-testimonial-card");
        if (i === activeIdx) {
          col.classList.add("is-testi-center");
          col.style.order = "2";
          if (card) card.classList.add("is-active");
        } else if (i === prevIdx) {
          col.classList.add("is-testi-prev");
          col.style.order = "1";
          if (card) card.classList.remove("is-active");
        } else if (i === nextIdx) {
          col.classList.add("is-testi-next");
          col.style.order = "3";
          if (card) card.classList.remove("is-active");
        } else {
          col.classList.add("is-testi-hidden");
          if (card) card.classList.remove("is-active");
        }
      });
    };

    prevBtn.addEventListener("click", () => {
      activeIdx = (activeIdx - 1 + cols.length) % cols.length;
      sync();
    });
    nextBtn.addEventListener("click", () => {
      activeIdx = (activeIdx + 1) % cols.length;
      sync();
    });

    sync();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initMenus();
  initTabs();
  initTourCarousels();
  initTestimonialCarousel();
  initTourArchive();
  initTourDetail();
  initMobileFooterAccordion();
  wrapProseTables();
  document.querySelectorAll('img[loading="lazy"]').forEach((img) => {
    img.loading = "eager";
  });
});
