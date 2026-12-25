// Progressive enhancement for Nét Cọ Art theme (0 external dependencies)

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
  if (!openSubs.length) return;
  openSubs.forEach((d) => {
    if (!d.contains(event.target)) {
      d.removeAttribute("open");
    }
  });
});

function initCountdowns() {
  const nodes = document.querySelectorAll("[data-nca-countdown]");
  if (!nodes.length) return;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const timers = [];

  nodes.forEach((el) => {
    const hours = Math.max(1, parseInt(el.dataset.hours || "12", 10) || 12);
    const targetMs = Date.now() + hours * 3600 * 1000;
    const dEl = el.querySelector('[data-cd="d"]');
    const hEl = el.querySelector('[data-cd="h"]');
    const mEl = el.querySelector('[data-cd="m"]');
    const sEl = el.querySelector('[data-cd="s"]');

    const pad = (n) => String(Math.max(0, n)).padStart(2, "0");
    const render = () => {
      const diff = Math.max(0, Math.floor((targetMs - Date.now()) / 1000));
      const days = Math.floor(diff / 86400);
      const hrs = Math.floor((diff % 86400) / 3600);
      const mins = Math.floor((diff % 3600) / 60);
      const secs = diff % 60;
      if (dEl) dEl.textContent = pad(days);
      if (hEl) hEl.textContent = pad(hrs);
      if (mEl) mEl.textContent = pad(mins);
      if (sEl) sEl.textContent = pad(secs);
    };
    render();
    if (!reduceMotion) {
      const id = window.setInterval(render, 1000);
      timers.push(id);
    }
  });

  window.addEventListener("pagehide", () => {
    timers.forEach((id) => window.clearInterval(id));
  }, { once: true });
}

function initFlashSalePagination() {
  document.querySelectorAll("[data-nca-fs-slider]").forEach((slider) => {
    const track = slider.querySelector("[data-nca-fs-track]");
    const dots = [...slider.querySelectorAll("[data-slide-to]")];
    const prev = slider.querySelector("[data-fs-prev]");
    const next = slider.querySelector("[data-fs-next]");
    if (!track) return;
    const cards = [...track.children];
    let current = 0;

    const sync = () => {
      const desktop = window.innerWidth >= 1024;
      if (!desktop) {
        cards.forEach((card) => { card.hidden = false; });
        return;
      }
      const totalPages = Math.max(1, Math.ceil(cards.length / 4));
      current = ((current % totalPages) + totalPages) % totalPages;
      const start = current * 4;
      const end = start + 4;
      cards.forEach((card, i) => {
        card.hidden = !(i >= start && i < end);
      });
      dots.forEach((d, i) => {
        d.classList.toggle("is-active", i === current);
      });
    };

    sync();
    window.addEventListener("resize", sync);
    if (prev) {
      prev.addEventListener("click", () => {
        if (window.innerWidth >= 1024) {
          current -= 1;
          sync();
        } else {
          track.scrollBy({ left: -track.clientWidth * 0.65, behavior: "smooth" });
        }
      });
    }
    if (next) {
      next.addEventListener("click", () => {
        if (window.innerWidth >= 1024) {
          current += 1;
          sync();
        } else {
          track.scrollBy({ left: track.clientWidth * 0.65, behavior: "smooth" });
        }
      });
    }
    dots.forEach((btn, idx) => {
      btn.addEventListener("click", () => {
        if (window.innerWidth >= 1024) {
          current = idx;
          sync();
        } else {
          track.scrollTo({ left: idx * track.clientWidth * 0.65, behavior: "smooth" });
          dots.forEach((d, i) => d.classList.toggle("is-active", i === idx));
        }
      });
    });
  });
}

function initHomeGridDots() {
  const targets = [
    ...document.querySelectorAll(".nca-new-products .od-product-list, .nca-top-tabs .od-tab-panel .od-product-list"),
  ];
  targets.forEach((listEl) => {
    if (listEl.querySelector(".nca-grid-dots")) return;
    const grid = listEl.querySelector(".grid");
    if (!grid) return;
    const dotsWrap = document.createElement("div");
    dotsWrap.className = "nca-grid-dots";
    dotsWrap.setAttribute("aria-hidden", "true");
    [0, 1, 2].forEach((idx) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = idx === 0 ? "nca-dot is-active" : "nca-dot";
      dot.tabIndex = -1;
      dot.addEventListener("click", () => {
        dotsWrap.querySelectorAll(".nca-dot").forEach((d, j) => d.classList.toggle("is-active", j === idx));
        if (grid.scrollWidth > grid.clientWidth) {
          grid.scrollTo({ left: idx * (grid.clientWidth * 0.7), behavior: "smooth" });
        }
      });
      dotsWrap.appendChild(dot);
    });
    listEl.appendChild(dotsWrap);
  });
}

function makeChevronSvg(dPath) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", "16");
  svg.setAttribute("height", "16");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2");
  const path = document.createElementNS(ns, "path");
  path.setAttribute("d", dPath);
  svg.appendChild(path);
  return svg;
}

function initBlogDateBadges() {
  document.querySelectorAll(".nca-home-blog .builder-list > ul > li time, .nca-blog-archive-sec .od-entry-meta time").forEach((el) => {
    const raw = (el.textContent || "").trim();
    const m = raw.match(/^(\d{2}\/\d{2})\/\d{4}$/);
    if (m) {
      el.textContent = m[1];
    }
  });
}

function initMobileBlogCarousel() {
  document.querySelectorAll(".nca-home-blog .builder-list").forEach((wrap) => {
    const ul = wrap.querySelector("ul");
    if (!ul || wrap.querySelector(".nca-blog-nav")) return;
    const prev = document.createElement("button");
    prev.type = "button";
    prev.className = "nca-blog-nav nca-blog-prev";
    prev.setAttribute("aria-label", "Tin trước");
    prev.appendChild(makeChevronSvg("M15 18l-6-6 6-6"));
    const next = document.createElement("button");
    next.type = "button";
    next.className = "nca-blog-nav nca-blog-next";
    next.setAttribute("aria-label", "Tin tiếp theo");
    next.appendChild(makeChevronSvg("M9 18l6-6-6-6"));
    prev.addEventListener("click", () => {
      if (ul.scrollWidth > ul.clientWidth + 4) {
        ul.scrollBy({ left: -ul.clientWidth, behavior: "smooth" });
      }
    });
    next.addEventListener("click", () => {
      if (ul.scrollWidth > ul.clientWidth + 4) {
        ul.scrollBy({ left: ul.clientWidth, behavior: "smooth" });
      }
    });
    wrap.appendChild(prev);
    wrap.appendChild(next);
  });
}

function initMobileFooterAccordions() {
  const cols = [...document.querySelectorAll(".nca-footer-cols > div:nth-child(2), .nca-footer-cols > div:nth-child(3)")];
  if (!cols.length) return;
  cols.forEach((col) => {
    const stack = col.querySelector(".od-stack");
    const heading = stack?.querySelector("h3");
    const menu = stack?.querySelector(".od-menu");
    if (!stack || !heading || !menu) return;
    heading.classList.add("nca-ftr-acc-trigger");
    heading.setAttribute("role", "button");
    heading.tabIndex = 0;
    const toggle = () => {
      if (window.innerWidth >= 768) return;
      const open = col.classList.toggle("is-acc-open");
      heading.setAttribute("aria-expanded", open ? "true" : "false");
    };
    const syncVp = () => {
      if (window.innerWidth >= 768) {
        col.classList.remove("is-acc-collapsed");
        col.classList.add("is-acc-open");
        heading.removeAttribute("aria-expanded");
      } else if (!col.dataset.accInit) {
        col.dataset.accInit = "1";
        col.classList.add("is-acc-collapsed");
        col.classList.remove("is-acc-open");
        heading.setAttribute("aria-expanded", "false");
      }
    };
    syncVp();
    window.addEventListener("resize", syncVp);
    heading.addEventListener("click", toggle);
    heading.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggle();
      }
    });
  });
}

function initTestimonials() {
  document.querySelectorAll("[data-nca-testimonials]").forEach((root) => {
    const slides = [...root.querySelectorAll("[data-testi-slide]")];
    const prev = root.querySelector("[data-testi-prev]");
    const next = root.querySelector("[data-testi-next]");
    if (slides.length <= 1) {
      if (prev) prev.hidden = true;
      if (next) next.hidden = true;
      return;
    }
    let idx = slides.findIndex((s) => !s.hidden);
    if (idx < 0) idx = 0;

    const update = (nextIdx) => {
      idx = (nextIdx + slides.length) % slides.length;
      slides.forEach((s, i) => {
        const active = i === idx;
        s.hidden = !active;
        s.classList.toggle("is-active", active);
      });
    };

    if (prev) prev.addEventListener("click", () => update(idx - 1));
    if (next) next.addEventListener("click", () => update(idx + 1));
  });
}

function initShowrooms() {
  document.querySelectorAll("[data-nca-showroom]").forEach((root) => {
    const citySel = root.querySelector("[data-showroom-city]");
    const distSel = root.querySelector("[data-showroom-district]");
    const tabs = [...root.querySelectorAll("[data-showroom-tab]")];
    const cards = [...root.querySelectorAll(".nca-branch-card")];
    if (!citySel || !distSel || !cards.length) return;

    const syncTabs = (city) => {
      tabs.forEach((tab) => {
        const active = (tab.dataset.showroomTab || "") === city;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-selected", active ? "true" : "false");
      });
    };

    const ensureActiveCard = () => {
      const visible = cards.filter((c) => !c.hidden);
      if (!visible.length) return;
      if (!visible.some((c) => c.classList.contains("is-active"))) {
        cards.forEach((c) => c.classList.remove("is-active"));
        visible[0].classList.add("is-active");
      }
    };

    const applyFilter = () => {
      const city = citySel.value;
      const dist = distSel.value;
      cards.forEach((c) => {
        const matchCity = !city || c.dataset.city === city;
        const matchDist = !dist || c.dataset.district === dist;
        c.hidden = !(matchCity && matchDist);
      });
      syncTabs(city);
      ensureActiveCard();
    };

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        citySel.value = tab.dataset.showroomTab || "";
        distSel.value = "";
        applyFilter();
      });
    });

    citySel.addEventListener("change", () => {
      distSel.value = "";
      applyFilter();
    });
    distSel.addEventListener("change", applyFilter);

    cards.forEach((card) => {
      const activate = () => {
        cards.forEach((c) => c.classList.remove("is-active"));
        card.classList.add("is-active");
      };
      card.addEventListener("click", activate);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          activate();
        }
      });
    });
  });
}

function initProductBuyBoxLayout() {
  const sec = document.querySelector(".nca-subpage-main .nca-product-detail-sec");
  if (!sec) return;
  const buyBox = sec.querySelector(".od-buy-box");
  const promo = sec.querySelector(".nca-promo-callout");
  if (!buyBox || !promo) return;
  const ctaRow = buyBox.querySelector(":scope > div:has([data-od-add-to-cart])");
  if (ctaRow && !buyBox.contains(promo)) {
    buyBox.insertBefore(promo, ctaRow);
  }
}

function makeFunnelSvg() {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", "16");
  svg.setAttribute("height", "16");
  svg.setAttribute("fill", "currentColor");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(ns, "path");
  path.setAttribute("d", "M3 5a1 1 0 0 1 1-1h16a1 1 0 0 1 .78 1.625L14 14.08V19a1 1 0 0 1-.553.894l-3 1.5A1 1 0 0 1 9 20.5v-6.42L3.22 5.625A1 1 0 0 1 3 5z");
  svg.appendChild(path);
  return svg;
}

function initShopSubpageEnhancements() {
  const headBar = document.querySelector(".nca-subpage-main .nca-shop-head-bar");
  const sidebarFilterForm = document.querySelector(".nca-subpage-main .nca-shop-sidebar form[data-od-facets]");
  let toggleBtn = null;
  let primaryDetails = null;

  const sidebarFilters = document.querySelectorAll(".nca-subpage-main .nca-shop-sidebar form[data-od-facets]");
  sidebarFilters.forEach((form) => {
    const details = form.querySelector(":scope > details");
    const submitBtn = form.querySelector(':scope > button[type="submit"]');
    if (details && submitBtn && !details.contains(submitBtn)) {
      details.appendChild(submitBtn);
    }

    if (details) {
      if (!primaryDetails) primaryDetails = details;
      const syncViewport = () => {
        if (details.dataset.userToggled === "1") return;
        if (window.innerWidth < 1024 && details.dataset.hasActive !== "1") {
          details.removeAttribute("open");
        } else if (window.innerWidth >= 1024) {
          details.setAttribute("open", "");
        }
        if (toggleBtn && details === primaryDetails) {
          toggleBtn.setAttribute("aria-expanded", details.hasAttribute("open") ? "true" : "false");
        }
      };
      const summary = details.querySelector("summary");
      if (summary) {
        summary.addEventListener("click", () => {
          details.dataset.userToggled = "1";
        });
      }
      details.addEventListener("toggle", () => {
        if (toggleBtn && details === primaryDetails) {
          toggleBtn.setAttribute("aria-expanded", details.hasAttribute("open") ? "true" : "false");
        }
      });
      syncViewport();
      window.addEventListener("resize", syncViewport);
    }
  });

  if (headBar && sidebarFilterForm && primaryDetails && !headBar.querySelector("[data-nca-filter-toggle]")) {
    toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.className = "nca-filter-toggle-btn";
    toggleBtn.dataset.ncaFilterToggle = "1";
    toggleBtn.setAttribute("aria-label", "Mở bộ lọc sản phẩm");
    toggleBtn.setAttribute("aria-expanded", primaryDetails.hasAttribute("open") ? "true" : "false");
    toggleBtn.appendChild(makeFunnelSvg());
    toggleBtn.addEventListener("click", () => {
      primaryDetails.dataset.userToggled = "1";
      const willOpen = !primaryDetails.hasAttribute("open");
      if (willOpen) {
        primaryDetails.setAttribute("open", "");
      } else {
        primaryDetails.removeAttribute("open");
      }
      toggleBtn.setAttribute("aria-expanded", willOpen ? "true" : "false");
    });
    headBar.appendChild(toggleBtn);
  }

  document.querySelectorAll('.nca-subpage-main .nca-shop-head-bar form[data-od-facets] select[name="sort"]').forEach((sel) => {
    sel.addEventListener("change", () => {
      sel.form?.submit();
    });
  });
}

function initLightboxImages() {
  document.querySelectorAll("img[loading='lazy']").forEach((img) => {
    img.loading = "eager";
    img.removeAttribute("loading");
  });
}

initCountdowns();
initFlashSalePagination();
initHomeGridDots();
initBlogDateBadges();
initMobileBlogCarousel();
initMobileFooterAccordions();
initTestimonials();
initShowrooms();
initProductBuyBoxLayout();
initShopSubpageEnhancements();
initLightboxImages();
