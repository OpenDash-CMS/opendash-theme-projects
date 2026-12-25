function initMenus() {
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    document.querySelectorAll(".mss-nav details.od-menu-sub[open], details.mss-filter-dd[open]").forEach((det) => {
      det.removeAttribute("open");
    });
    document.querySelectorAll("[data-mss-dropdown].is-open").forEach((drop) => {
      drop.classList.remove("is-open");
      const btn = drop.querySelector("[data-mss-dropdown-btn]");
      if (btn) btn.setAttribute("aria-expanded", "false");
    });
  });

  document.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    document.querySelectorAll(".mss-nav details.od-menu-sub[open], details.mss-filter-dd[open]").forEach((det) => {
      if (!det.contains(target)) det.removeAttribute("open");
    });
    document.querySelectorAll("[data-mss-dropdown].is-open").forEach((drop) => {
      if (!drop.contains(target)) {
        drop.classList.remove("is-open");
        const btn = drop.querySelector("[data-mss-dropdown-btn]");
        if (btn) btn.setAttribute("aria-expanded", "false");
      }
    });
  });
}

function initCarousels() {
  const prefersReduced =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.querySelectorAll("[data-mss-carousel]").forEach((root) => {
    const slides = [...root.querySelectorAll("[data-mss-slide]")];
    if (slides.length <= 1) return;

    const dots = [...root.querySelectorAll("[data-mss-goto]")];
    const prevBtn = root.querySelector("[data-mss-prev]");
    const nextBtn = root.querySelector("[data-mss-next]");
    let index = Math.max(
      0,
      slides.findIndex((s) => s.classList.contains("is-active"))
    );

    const show = (nextIdx) => {
      index = ((nextIdx % slides.length) + slides.length) % slides.length;
      slides.forEach((slide, i) => slide.classList.toggle("is-active", i === index));
      dots.forEach((dot, i) => dot.classList.toggle("is-active", i === index));
    };

    if (prevBtn) prevBtn.addEventListener("click", () => show(index - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => show(index + 1));
    dots.forEach((dot) => {
      dot.addEventListener("click", () => {
        const targetIdx = Number.parseInt(dot.getAttribute("data-mss-goto") || "0", 10);
        if (!Number.isNaN(targetIdx)) show(targetIdx);
      });
    });

    const autoplaySec = Number.parseInt(root.getAttribute("data-autoplay") || "0", 10);
    if (!prefersReduced && autoplaySec > 0) {
      let timer = window.setInterval(() => show(index + 1), autoplaySec * 1000);
      root.addEventListener("mouseenter", () => {
        window.clearInterval(timer);
      });
      root.addEventListener("mouseleave", () => {
        window.clearInterval(timer);
        timer = window.setInterval(() => show(index + 1), autoplaySec * 1000);
      });
    }
  });
}

function initCopyButtons() {
  document.addEventListener("click", async (event) => {
    const btn = event.target instanceof Element ? event.target.closest("[data-mss-copy]") : null;
    if (!btn) return;
    const code = btn.getAttribute("data-mss-copy") || "";
    if (!code) return;

    const originalText = btn.textContent || code;
    const copiedLabel = btn.getAttribute("data-copied-label") || "Đã sao chép";

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(code);
      }
    } catch {
      // Fallback gracefully when clipboard permissions are restricted
    }

    btn.textContent = copiedLabel;
    window.setTimeout(() => {
      btn.textContent = originalText;
    }, 1800);
  });
}

function initSpotlights() {
  document.querySelectorAll("[data-mss-spotlight]").forEach((root) => {
    const frames = [...root.querySelectorAll("[data-mss-frame]")];
    const thumbs = [...root.querySelectorAll("[data-mss-thumb]")];

    thumbs.forEach((thumb) => {
      thumb.addEventListener("click", () => {
        const target = thumb.getAttribute("data-mss-thumb");
        frames.forEach((f) => {
          f.classList.toggle("is-active", f.getAttribute("data-mss-frame") === target);
        });
        thumbs.forEach((t) => {
          t.classList.toggle("is-active", t === thumb);
        });
      });
    });

    const variants = [...root.querySelectorAll("[data-mss-variant]")];
    variants.forEach((chip) => {
      chip.addEventListener("click", () => {
        variants.forEach((c) => c.classList.toggle("is-active", c === chip));
      });
    });
  });
}

function initCountdowns() {
  document.querySelectorAll("[data-mss-countdown-hours]").forEach((el) => {
    const hours = Number.parseFloat(el.getAttribute("data-mss-countdown-hours") || "12");
    const targetTime = Date.now() + Math.max(1, hours) * 3600 * 1000;
    const hNode = el.querySelector('[data-cd="h"]');
    const mNode = el.querySelector('[data-cd="m"]');
    const sNode = el.querySelector('[data-cd="s"]');
    if (!hNode || !mNode || !sNode) return;

    const pad = (n) => String(Math.max(0, n)).padStart(2, "0");
    const tick = () => {
      const diffSec = Math.max(0, Math.floor((targetTime - Date.now()) / 1000));
      const h = Math.floor(diffSec / 3600);
      const m = Math.floor((diffSec % 3600) / 60);
      const s = diffSec % 60;
      hNode.textContent = pad(h);
      mNode.textContent = pad(m);
      sNode.textContent = pad(s);
    };
    tick();
    window.setInterval(tick, 1000);
  });
}

function initBeforeAfter() {
  document.querySelectorAll("[data-mss-ba]").forEach((stage) => {
    const range = stage.querySelector("input.mss-ba-range");
    if (!range) return;
    const update = () => {
      stage.style.setProperty("--ba-pos", `${range.value}%`);
    };
    range.addEventListener("input", update);
    range.addEventListener("change", update);
    update();
  });
}

function initFiltersAndBranches() {
  document.querySelectorAll("[data-mss-dropdown]").forEach((drop) => {
    const btn = drop.querySelector("[data-mss-dropdown-btn]");
    if (!btn) return;
    btn.addEventListener("click", () => {
      const open = drop.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });

  document.querySelectorAll("[data-mss-branches]").forEach((root) => {
    const citySelect = root.querySelector("[data-mss-city]");
    const cityTabs = [...root.querySelectorAll("[data-mss-city-tab]")];
    const queryInput = root.querySelector("[data-mss-branch-query]");
    const listItems = [...root.querySelectorAll("[data-mss-branch]")];
    const cards = [...root.querySelectorAll("[data-mss-branch-card]")];

    const syncTabs = (val) => {
      cityTabs.forEach((tab) => {
        const active = (tab.getAttribute("data-mss-city-tab") || "").trim().toLowerCase() === val;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-selected", active ? "true" : "false");
      });
    };

    const filter = () => {
      const city = (citySelect ? citySelect.value : "").trim().toLowerCase();
      const query = (queryInput ? queryInput.value : "").trim().toLowerCase();
      syncTabs(city);

      const applyMatch = (el) => {
        const elCity = (el.getAttribute("data-city") || "").toLowerCase();
        const elSearch = (el.getAttribute("data-search") || "").toLowerCase();
        const matchCity = !city || elCity === city;
        const matchQuery = !query || elSearch.includes(query);
        el.hidden = !(matchCity && matchQuery);
      };

      listItems.forEach(applyMatch);
      cards.forEach(applyMatch);
      const firstVisibleIdx = listItems.findIndex((n) => !n.hidden);
      if (firstVisibleIdx >= 0) {
        listItems.forEach((n, i) => n.classList.toggle("is-active", i === firstVisibleIdx));
        cards.forEach((c, i) => c.classList.toggle("is-active", i === firstVisibleIdx));
      }
    };

    cityTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const val = tab.getAttribute("data-mss-city-tab") || "";
        if (citySelect) citySelect.value = val;
        filter();
      });
    });

    if (citySelect) citySelect.addEventListener("change", filter);
    if (queryInput) queryInput.addEventListener("input", filter);

    listItems.forEach((item, idx) => {
      item.addEventListener("click", () => {
        listItems.forEach((n, i) => n.classList.toggle("is-active", i === idx));
        cards.forEach((c, i) => c.classList.toggle("is-active", i === idx));
      });
    });
  });
}

function preloadHiddenSliderImages() {
  document.querySelectorAll('img[loading="lazy"]').forEach((img) => {
    if (
      img.hasAttribute("data-od-lb-img") ||
      img.closest("[data-mss-carousel], [data-mss-spotlight], .mss-brands-card")
    ) {
      img.loading = "eager";
    }
  });
}

function initMobileFooterAccordions() {
  const footerLinksCol = document.querySelector(".mss-footer-col:nth-child(2)");
  if (!footerLinksCol) return;
  const titleEl = footerLinksCol.querySelector(".mss-footer-title");
  const menuEl = footerLinksCol.querySelector(".mss-footer-menu");
  if (!titleEl || !menuEl || titleEl.querySelector(".mss-footer-acc-btn")) return;

  const label = (titleEl.textContent || "").trim();
  if (!label) return;

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "mss-footer-acc-btn";
  btn.setAttribute("aria-expanded", "false");
  btn.innerHTML = `<span>${label}</span><svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 5 5 5-5 5"/></svg>`;

  titleEl.textContent = "";
  titleEl.appendChild(btn);

  btn.addEventListener("click", () => {
    const open = footerLinksCol.classList.toggle("is-open");
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  });
}

function initAccentHeadings() {
  const rules = [
    ['[data-node-id="home-story-heading"]', "từ thảo mộc Việt"],
    ['[data-node-id="home-about-h2"]', "Mộc Sắc Spa"],
    ['[data-node-id="home-faq-h2"]', "thường gặp"],
  ];

  rules.forEach(([selector, suffix]) => {
    const heading = document.querySelector(selector);
    if (!heading || heading.querySelector(".mss-accent-text")) return;
    const raw = (heading.textContent || "").trim();
    if (!raw.endsWith(suffix) || raw === suffix) return;
    const prefix = raw.slice(0, raw.length - suffix.length);
    heading.textContent = "";
    heading.append(document.createTextNode(prefix));
    const span = document.createElement("span");
    span.className = "mss-accent-text";
    span.textContent = suffix;
    heading.append(span);
  });
}

function initDescToggles() {
  document.querySelectorAll("[data-mss-desc-toggle]").forEach((btn) => {
    const card = btn.closest(".mss-sdetail-desc-card");
    const prose = card ? card.querySelector(".od-entry-content, .mss-prose") : null;
    if (!card || !prose) return;
    card.classList.add("is-collapsible");
    const label = btn.querySelector("span") || btn;
    const setOpen = (open) => {
      card.classList.toggle("is-expanded", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      label.textContent = open ? "Thu gọn" : "Xem thêm";
    };
    setOpen(false);
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      setOpen(!card.classList.contains("is-expanded"));
    });
  });
}

function initScrollDots(containerSelector, itemSelector, ariaPrefix, maxDots) {
  document.querySelectorAll(containerSelector).forEach((track) => {
    const items = [...track.querySelectorAll(itemSelector)];
    if (items.length <= 1 || !track.parentElement) return;
    if (track.parentElement.querySelector(".mss-strip-dots")) return;

    const dotCount = maxDots ? Math.min(maxDots, items.length) : items.length;
    const nav = document.createElement("div");
    nav.className = "mss-strip-dots";
    nav.setAttribute("role", "tablist");
    nav.setAttribute("aria-label", ariaPrefix);

    const dots = [];
    for (let i = 0; i < dotCount; i += 1) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = i === 0 ? "mss-strip-dot is-active" : "mss-strip-dot";
      btn.setAttribute("aria-label", `${ariaPrefix} ${i + 1}`);
      btn.addEventListener("click", () => {
        const target = items[Math.min(items.length - 1, Math.round((i * (items.length - 1)) / Math.max(1, dotCount - 1)))];
        if (target) {
          track.scrollTo({ left: Math.max(0, target.offsetLeft - track.offsetLeft - 12), behavior: "smooth" });
        }
      });
      nav.appendChild(btn);
      dots.push(btn);
    }

    track.parentElement.appendChild(nav);

    let rafId = 0;
    const syncActive = () => {
      rafId = 0;
      const maxScroll = Math.max(1, track.scrollWidth - track.clientWidth);
      const ratio = Math.min(1, Math.max(0, track.scrollLeft / maxScroll));
      const idx = Math.round(ratio * (dotCount - 1));
      dots.forEach((d, i) => d.classList.toggle("is-active", i === idx));
    };
    track.addEventListener("scroll", () => {
      if (!rafId) rafId = window.requestAnimationFrame(syncActive);
    }, { passive: true });
  });
}

function boot() {
  preloadHiddenSliderImages();
  initMenus();
  initCarousels();
  initCopyButtons();
  initSpotlights();
  initCountdowns();
  initBeforeAfter();
  initFiltersAndBranches();
  initMobileFooterAccordions();
  initAccentHeadings();
  initDescToggles();
  initScrollDots(".mss-coupons-grid", ".mss-coupon-ticket", "Mã ưu đãi", 3);
  initScrollDots(".mss-brands-card .od-responsive-grid", ".od-logo-strip-item", "Đối tác", 3);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot, { once: true });
} else {
  boot();
}
